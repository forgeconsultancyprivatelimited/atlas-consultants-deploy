import crypto from 'node:crypto';
import type { Express, Request, Response } from 'express';
import { db, DbClient, DbUser, generateId, hashPassword, STAFF_ROLES, StaffRole, verifyPassword } from './db.js';
import {
  AuthenticatedRequest,
  authenticateSession,
  auditContext,
  clearSessionCookie,
  createAdminNotification,
  createSession,
  getPermissionsList,
  rateLimitAuth,
  requireAuth,
  requireClient,
  requireStaff,
  revokeAllUserSessions,
  revokeSessionByToken,
  setSessionCookie,
  writeAuditLog,
} from './security.js';
import { sendHtmlEmail, escapeEmailHtml } from './emailService.js';
import { sendBookingConfirmation } from './bookingEmails.js';
import { isValidTimeZone, parseSlot, zonedTimeToUtcMs } from './timeUtils.js';
import { getEmailConfig, processInvoiceReminders, retryEmailLog, sendTemplatedEmail } from './emailService.js';
import {
  createRazorpayInstance,
  finalizeCapturedPayment,
  getRazorpayConfig,
  processRefundUpdate,
  recordFailedPayment,
  verifyRazorpaySignature,
  verifyWebhookSignature,
} from './razorpayService.js';

function getBaseUrl(req: Request): string {
  if (process.env.APP_URL && !process.env.APP_URL.includes('MY_APP_URL')) {
    return process.env.APP_URL.replace(/\/$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'http';
  const host = req.headers.host || 'localhost:3000';
  return `${proto}://${host}`;
}

function sanitizeUser(user: DbUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    mustResetPassword: Boolean(user.must_reset_password),
    createdAt: user.created_at,
    lastLogin: user.last_login,
    permissions: getPermissionsList(user.role),
  };
}

function generateTempPassword(): string {
  return `Atl@${crypto.randomBytes(4).toString('hex')}!`;
}

function calcFinalPrice(base: number, discount: number): number {
  return Math.max(0, Math.round((base - discount) * 100) / 100);
}

export function registerApiRoutes(app: Express): void {

  // =========================================================
  // ACTIVITY TRAIL: every successful admin change is stored.
  // Named audit entries (writeAuditLog) are written by the routes themselves; this catches the rest.
  // =========================================================
  const REDACT_KEYS = /pass|secret|token|key|hash|otp|signature|cvv|card/i;
  const redact = (value: any, depth = 0): any => {
    if (value === null || typeof value !== 'object' || depth > 3) return value;
    if (Array.isArray(value)) return value.slice(0, 20).map((v) => redact(v, depth + 1));
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(value)) out[k] = REDACT_KEYS.test(k) ? '[hidden]' : redact(v, depth + 1);
    return out;
  };
  app.use('/api/admin', (req: Request, res: Response, next) => {
    if (!['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method)) {
      next();
      return;
    }
    const store = { logged: false };
    res.on('finish', () => {
      try {
        const user = (req as AuthenticatedRequest).authUser;
        if (!user || store.logged || res.statusCode >= 400) return;
        const path = req.originalUrl.split('?')[0];
        const moduleName = (path.split('/')[3] || 'admin').replace(/-/g, ' ');
        let body = '';
        try {
          body = JSON.stringify(redact(req.body ?? {})).slice(0, 1500);
        } catch {
          body = '';
        }
        writeAuditLog({
          actorUserId: user.id,
          actorEmail: user.email,
          actorRole: user.role,
          action: `${req.method} ${path}`,
          module: moduleName.charAt(0).toUpperCase() + moduleName.slice(1),
          details: body && body !== '{}' ? `Changed fields: ${body}` : 'Change submitted',
          ipAddress: req.ip || '',
        });
      } catch {
        /* the trail must never break a request */
      }
    });
    auditContext.run(store, () => next());
  });

  // Client-side CRM actions (leads, proposals, expenses, ...) report here so they are stored on the server too.
  app.post('/api/admin/activity', requireStaff('dashboard:view'), rateLimitAuth(120, 60_000), (req: AuthenticatedRequest, res: Response) => {
    const b = req.body ?? {};
    const action = String(b.action || '').trim().slice(0, 120);
    const moduleName = String(b.module || 'CRM').trim().slice(0, 60);
    const details = String(b.details || '').trim().slice(0, 1500);
    if (!action) {
      res.status(400).json({ error: 'Action is required.' });
      return;
    }
    writeAuditLog({
      actorUserId: req.authUser!.id,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action,
      module: moduleName,
      details,
      ipAddress: req.ip || '',
    });
    res.status(201).json({ ok: true });
  });
  // =========================================================
  // HEALTH & PUBLIC ENDPOINTS (Zero Secrets Exposed)
  // =========================================================
  app.get('/api/health', (_req: Request, res: Response) => {
    const rzp = getRazorpayConfig();
    res.json({
      status: 'ok',
      razorpayConfigured: rzp.isConfigured,
      razorpayMode: rzp.mode,
    });
  });

  app.get('/api/public/config', (_req: Request, res: Response) => {
    const rzp = getRazorpayConfig();
    const companyRow = db.prepare("SELECT value_json FROM system_settings WHERE key = 'company_profile'").get() as
      | { value_json: string }
      | undefined;
    res.json({
      razorpayKeyId: rzp.keyId || null,
      razorpayMode: rzp.mode,
      razorpayConfigured: rzp.isConfigured && !rzp.keyTypeMismatch,
      keyTypeMismatch: rzp.keyTypeMismatch,
      company: companyRow ? JSON.parse(companyRow.value_json) : null,
    });
  });

  app.get('/api/public/catalog', (_req: Request, res: Response) => {
    const products = db.prepare("SELECT * FROM products WHERE status = 'ACTIVE' ORDER BY created_at DESC").all();
    const services = db.prepare("SELECT * FROM services WHERE status = 'ACTIVE' ORDER BY created_at DESC").all();
    res.json({ products, services });
  });

  app.post('/api/public/leads', rateLimitAuth(10, 60_000), (req: Request, res: Response) => {
    const { companyName, contactPerson, email, phone, country, industry, interestedService, estimatedDealValue, currency, notes } =
      req.body ?? {};
    if (!contactPerson || !email) {
      res.status(400).json({ error: 'Contact name and email are required.' });
      return;
    }
    const countRow = db.prepare('SELECT COUNT(*) as cnt FROM leads').get() as { cnt: number };
    const leadCode = `LEAD-${String((countRow?.cnt || 0) + 1).padStart(3, '0')}`;
    const id = generateId('lead');
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO leads (id, lead_code, company_name, contact_person, email, phone, country, industry, interested_service, estimated_deal_value, currency, status, notes, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New Lead', ?, ?)
    `).run(
      id,
      leadCode,
      String(companyName || contactPerson),
      String(contactPerson),
      String(email),
      String(phone || ''),
      String(country || 'India'),
      String(industry || 'Enterprise'),
      String(interestedService || 'Advisory'),
      Number(estimatedDealValue || 0),
      String(currency || 'INR'),
      String(notes || ''),
      now
    );

    createAdminNotification({
      eventType: 'NEW_LEAD',
      title: 'New Website Inquiry',
      message: `${companyName || contactPerson} (${email}) submitted an inquiry for ${interestedService || 'Advisory'}.`,
      relatedRecordType: 'lead',
      relatedRecordId: id,
    });

    res.status(201).json({ id, leadCode, status: 'New Lead' });
  });


  // =========================================================
  // PAID CONSULTATION BOOKINGS
  // Fees are fixed here on the server so a visitor cannot change the amount.
  // A booking becomes a lead only after Razorpay confirms payment.
  // =========================================================
  const CONSULTATION_GST_RATE = 0.18;
  // India: INR + 18% GST. Outside India: USD, no GST (export of services).
  const CONSULTATION_TYPES: Record<string, { label: string; baseINR: number; baseUSD: number }> = {
    FOUNDER: { label: 'Consultation with the Founder', baseINR: 15000, baseUSD: 200 },
    STANDARD: { label: 'Normal Consulting Session', baseINR: 2500, baseUSD: 50 },
  };

  db.exec(`
    CREATE TABLE IF NOT EXISTS consultation_bookings (
      id TEXT PRIMARY KEY,
      booking_code TEXT NOT NULL,
      order_id TEXT NOT NULL UNIQUE,
      session_type TEXT NOT NULL,
      base_amount INTEGER NOT NULL,
      gst_amount INTEGER NOT NULL,
      total_amount INTEGER NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      company TEXT NOT NULL DEFAULT '',
      country TEXT NOT NULL DEFAULT '',
      timezone TEXT NOT NULL DEFAULT '',
      booking_date TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      meeting_format TEXT NOT NULL DEFAULT '',
      focus_area TEXT NOT NULL DEFAULT '',
      agenda TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'PENDING',
      payment_id TEXT,
      lead_id TEXT,
      created_at TEXT NOT NULL,
      paid_at TEXT
    )
  `);

  {
    const cols = (db.prepare('PRAGMA table_info(consultation_bookings)').all() as Array<{ name: string }>).map((c) => c.name);
    const addCol = (name: string, ddl: string) => {
      if (!cols.includes(name)) db.exec(`ALTER TABLE consultation_bookings ADD COLUMN ${name} ${ddl}`);
    };
    addCol('currency', "TEXT NOT NULL DEFAULT 'INR'");
    addCol('utc_start', 'INTEGER');
    addCol('rem24_sent', 'INTEGER NOT NULL DEFAULT 0');
    addCol('rem1_sent', 'INTEGER NOT NULL DEFAULT 0');
  }

  const finalizeConsultationBooking = (orderId: string, paymentId: string): { bookingCode: string } | null => {
    const row = db.prepare('SELECT * FROM consultation_bookings WHERE order_id = ?').get(orderId) as any;
    if (!row) return null;
    if (row.status === 'PAID') return { bookingCode: row.booking_code };

    const now = new Date().toISOString();
    const typeInfo = CONSULTATION_TYPES[row.session_type];
    const countRow = db.prepare('SELECT COUNT(*) as cnt FROM leads').get() as { cnt: number };
    const leadCode = `LEAD-${String((countRow?.cnt || 0) + 1).padStart(3, '0')}`;
    const leadId = generateId('lead');
    const notes =
      `CONSULTATION BOOKING (PAID - ${typeInfo?.label || row.session_type}): ` +
      `${row.booking_date} @ ${row.time_slot} (${row.timezone}). Format: ${row.meeting_format}. ` +
      `Paid ${row.currency || 'INR'} ${row.total_amount} (fee ${row.base_amount}${row.gst_amount ? ` + 18% GST ${row.gst_amount}` : ', no GST'}). ` +
      `Booking ${row.booking_code}, Razorpay payment ${paymentId}. Agenda: ${row.agenda || 'None'}`;

    db.prepare(`
      INSERT INTO leads (id, lead_code, company_name, contact_person, email, phone, country, industry, interested_service, estimated_deal_value, currency, status, notes, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New Lead', ?, ?)
    `).run(
      leadId,
      leadCode,
      row.company || row.name,
      row.name,
      row.email,
      row.phone,
      row.country || 'India',
      'Consultation Inbound',
      row.focus_area || 'Advisory',
      row.total_amount,
      row.currency || 'INR',
      notes,
      now
    );
    db.prepare(`UPDATE consultation_bookings SET status = 'PAID', payment_id = ?, lead_id = ?, paid_at = ? WHERE order_id = ?`).run(
      paymentId,
      leadId,
      now,
      orderId
    );
    createAdminNotification({
      eventType: 'NEW_LEAD',
      title: 'Paid Consultation Booked',
      message: `${row.name} (${row.email}) paid ${row.currency || 'INR'} ${row.total_amount} for ${typeInfo?.label || row.session_type} on ${row.booking_date} @ ${row.time_slot}.`,
      relatedRecordType: 'lead',
      relatedRecordId: leadId,
    });
    // Confirmation and reminder emails (sent in the background; a mail problem never blocks the booking).
    const fresh = db.prepare('SELECT * FROM consultation_bookings WHERE order_id = ?').get(orderId) as any;
    if (fresh?.utc_start && fresh.utc_start - Date.now() < 24 * 60 * 60 * 1000) {
      db.prepare('UPDATE consultation_bookings SET rem24_sent = 1 WHERE order_id = ?').run(orderId);
    }
    void sendBookingConfirmation(fresh).catch((err) => console.warn('[Booking email]', err));
    return { bookingCode: row.booking_code };
  };

  app.get('/api/public/consultation/fees', (_req: Request, res: Response) => {
    const fees = Object.entries(CONSULTATION_TYPES).map(([type, info]) => {
      const gst = Math.round(info.baseINR * CONSULTATION_GST_RATE);
      return { type, label: info.label, baseINR: info.baseINR, gstINR: gst, totalINR: info.baseINR + gst, totalUSD: info.baseUSD };
    });
    res.json({ gstRatePercent: CONSULTATION_GST_RATE * 100, fees });
  });

  app.post('/api/public/consultation/order', rateLimitAuth(10, 60_000), async (req: Request, res: Response) => {
    try {
      const b = req.body ?? {};
      const typeInfo = CONSULTATION_TYPES[String(b.sessionType || '')];
      const name = String(b.name || '').trim().slice(0, 120);
      const email = String(b.email || '').trim().slice(0, 160);
      const bookingDate = String(b.date || '').trim().slice(0, 20);
      const timeSlot = String(b.timeSlot || '').trim().slice(0, 60);
      if (!typeInfo) {
        res.status(400).json({ error: 'Please choose a consultation type.' });
        return;
      }
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !bookingDate || !timeSlot) {
        res.status(400).json({ error: 'Name, a valid email, date and time slot are required.' });
        return;
      }

      const rzpConn = createRazorpayInstance();
      if (!rzpConn) {
        res.status(503).json({ error: 'Online payments are not configured yet. Please contact us to book.' });
        return;
      }

      // Clients in India pay in INR plus 18% GST; everyone else pays in USD with no GST.
      const isIndia = String(b.country || '').trim().toLowerCase() === 'india';
      const currency = isIndia ? 'INR' : 'USD';
      const baseAmount = isIndia ? typeInfo.baseINR : typeInfo.baseUSD;
      const gstAmount = isIndia ? Math.round(baseAmount * CONSULTATION_GST_RATE) : 0;
      const totalAmount = baseAmount + gstAmount;
      const bookingCode = `CNS-${crypto.randomInt(100000, 999999)}`;

      const tz = isValidTimeZone(String(b.timezone || '')) ? String(b.timezone) : 'Asia/Kolkata';
      const slot = parseSlot(timeSlot);
      const utcStart = slot ? zonedTimeToUtcMs(bookingDate, slot.hour, slot.minute, tz) : null;
      if (utcStart !== null && utcStart < Date.now()) {
        res.status(400).json({ error: 'Please choose a date and time in the future.' });
        return;
      }

      const order = await rzpConn.client.orders.create({
        amount: totalAmount * 100,
        currency,
        receipt: bookingCode,
        notes: {
          booking: bookingCode,
          session: typeInfo.label,
          client: name,
          email,
          slot: `${bookingDate} ${timeSlot}`.slice(0, 120),
        },
      });

      db.prepare(`
        INSERT INTO consultation_bookings
          (id, booking_code, order_id, session_type, base_amount, gst_amount, total_amount, name, email, phone, company, country, timezone, booking_date, time_slot, meeting_format, focus_area, agenda, status, created_at, currency, utc_start)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?, ?, ?)
      `).run(
        generateId('cns'),
        bookingCode,
        order.id,
        String(b.sessionType),
        baseAmount,
        gstAmount,
        totalAmount,
        name,
        email,
        String(b.phone || '').slice(0, 40),
        String(b.company || '').slice(0, 160),
        String(b.country || '').slice(0, 80),
        tz,
        bookingDate,
        timeSlot,
        String(b.meetingFormat || '').slice(0, 60),
        String(b.focusArea || '').slice(0, 120),
        String(b.agenda || '').slice(0, 2000),
        new Date().toISOString(),
        currency,
        utcStart
      );

      res.status(200).json({
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: rzpConn.config.keyId,
        bookingCode,
        label: typeInfo.label,
        breakdown: { base: baseAmount, gst: gstAmount, total: totalAmount, currency },
      });
    } catch (err: any) {
      const description = err?.error?.description || err?.message || 'Could not start payment.';
      res.status(500).json({ error: description });
    }
  });

  app.post('/api/public/consultation/verify', rateLimitAuth(20, 60_000), (req: Request, res: Response) => {
    try {
      const cfg = getRazorpayConfig();
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body ?? {};
      if (
        !cfg.keySecret ||
        typeof razorpay_order_id !== 'string' ||
        typeof razorpay_payment_id !== 'string' ||
        typeof razorpay_signature !== 'string'
      ) {
        res.status(400).json({ verified: false, error: 'Missing or invalid payment details.' });
        return;
      }
      if (!verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature, cfg.keySecret)) {
        res.status(400).json({ verified: false, error: 'Payment signature mismatch. Booking not confirmed.' });
        return;
      }
      const result = finalizeConsultationBooking(razorpay_order_id, razorpay_payment_id);
      if (!result) {
        res.status(404).json({ verified: false, error: 'No booking found for this payment.' });
        return;
      }
      res.status(200).json({ verified: true, bookingCode: result.bookingCode });
    } catch {
      res.status(500).json({ verified: false, error: 'Could not verify the payment.' });
    }
  });

  // =========================================================
  // SEPARATED AUTHENTICATION ROUTES
  // =========================================================
  app.post('/api/auth/client/login', rateLimitAuth(20, 60_000), (req: Request, res: Response) => {
    const { email, password } = req.body ?? {};
    if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.trim().toLowerCase()) as
      | DbUser
      | undefined;

    if (!user || !verifyPassword(password, user.password_hash)) {
      res.status(401).json({ error: 'Invalid client email or password.' });
      return;
    }

    if (user.role !== 'CLIENT') {
      res.status(403).json({
        error: 'This sign-in route is restricted to Client Portal accounts.',
      });
      return;
    }

    if (user.status !== 'ACTIVE') {
      res.status(403).json({ error: 'Your client account is currently inactive. Contact Atlas support.' });
      return;
    }

    const client = db.prepare('SELECT * FROM clients WHERE user_id = ?').get(user.id) as DbClient | undefined;
    if (!client || client.status !== 'ACTIVE') {
      res.status(403).json({ error: 'Client profile is deactivated or unavailable.' });
      return;
    }

    const { rawToken, expiresAt } = createSession(user);
    setSessionCookie(res, rawToken, expiresAt);

    writeAuditLog({
      actorUserId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: 'CLIENT_LOGIN',
      module: 'Auth',
      details: `Client login succeeded for ${client.company_name}`,
      ipAddress: req.ip || '',
    });

    res.json({
      token: rawToken,
      expiresAt,
      user: sanitizeUser(user),
      client,
    });
  });

  app.post('/api/auth/admin/login', rateLimitAuth(15, 60_000), (req: Request, res: Response) => {
    const { username, email, password } = req.body ?? {};
    const identifier = String(username || email || '').trim().toLowerCase();

    if (!identifier || !password || typeof password !== 'string') {
      res.status(400).json({ error: 'Username/email and password are required.' });
      return;
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(identifier) as DbUser | undefined;

    if (!user || !verifyPassword(password, user.password_hash)) {
      res.status(401).json({ error: 'Invalid executive credentials.' });
      return;
    }

    if (!STAFF_ROLES.includes(user.role as StaffRole)) {
      writeAuditLog({
        actorUserId: user.id,
        actorEmail: user.email,
        actorRole: user.role,
        action: 'BLOCKED_CLIENT_ADMIN_LOGIN',
        module: 'Security',
        details: `Client account ${user.email} attempted login on /admin/login`,
        ipAddress: req.ip || '',
      });
      res.status(403).json({ error: 'Access denied: Internal staff credentials required.' });
      return;
    }

    if (user.status !== 'ACTIVE') {
      res.status(403).json({ error: 'This staff account has been deactivated.' });
      return;
    }

    const { rawToken, expiresAt } = createSession(user);
    setSessionCookie(res, rawToken, expiresAt);

    writeAuditLog({
      actorUserId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: 'ADMIN_LOGIN',
      module: 'Auth',
      details: `Staff login succeeded (${user.role})`,
      ipAddress: req.ip || '',
    });

    res.json({
      token: rawToken,
      expiresAt,
      user: sanitizeUser(user),
    });
  });

  app.get('/api/auth/me', (req: AuthenticatedRequest, res: Response) => {
    const user = authenticateSession(req);
    if (!user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }
    res.json({
      user: sanitizeUser(user),
      client: req.authClient || null,
    });
  });

  app.post('/api/auth/logout', (req: AuthenticatedRequest, res: Response) => {
    const user = authenticateSession(req);
    if (req.rawToken) {
      revokeSessionByToken(req.rawToken);
    }
    clearSessionCookie(res);
    if (user) {
      writeAuditLog({
        actorUserId: user.id,
        actorEmail: user.email,
        actorRole: user.role,
        action: 'LOGOUT',
        module: 'Auth',
        details: 'Session terminated',
        ipAddress: req.ip || '',
      });
    }
    res.json({ ok: true });
  });

  app.post('/api/auth/change-password', requireAuth, rateLimitAuth(10, 60_000), (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const { currentPassword, newPassword } = req.body ?? {};
    if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 8) {
      res.status(400).json({ error: 'New password must be at least 8 characters long.' });
      return;
    }
    if (!user.must_reset_password) {
      if (!currentPassword || !verifyPassword(String(currentPassword), user.password_hash)) {
        res.status(400).json({ error: 'Current password is incorrect.' });
        return;
      }
    }

    db.prepare('UPDATE users SET password_hash = ?, must_reset_password = 0 WHERE id = ?').run(
      hashPassword(newPassword),
      user.id
    );

    writeAuditLog({
      actorUserId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: 'PASSWORD_UPDATED',
      module: 'Auth',
      details: 'User updated account password',
      ipAddress: req.ip || '',
    });

    res.json({ ok: true, mustResetPassword: false });
  });

  // =========================================================
  // CLIENT PORTAL ROUTES (Strictly Scoped to authClient.id)
  // =========================================================
  app.get('/api/client/dashboard', requireClient, (req: AuthenticatedRequest, res: Response) => {
    const client = req.authClient!;
    const projects = db.prepare('SELECT * FROM projects WHERE client_id = ? ORDER BY created_at DESC').all(client.id);
    const quotations = db.prepare('SELECT * FROM quotations WHERE client_id = ? ORDER BY created_at DESC').all(client.id);
    const agreements = db.prepare('SELECT * FROM agreements WHERE client_id = ? ORDER BY created_at DESC').all(client.id);
    const invoices = db.prepare('SELECT * FROM invoices WHERE client_id = ? ORDER BY created_at DESC').all(client.id) as any[];
    const orders = db.prepare('SELECT * FROM orders WHERE client_id = ? ORDER BY created_at DESC').all(client.id) as any[];
    const payments = db.prepare('SELECT * FROM payments WHERE client_id = ? ORDER BY created_at DESC').all(client.id);
    const supportRequests = db
      .prepare('SELECT * FROM support_requests WHERE client_id = ? ORDER BY created_at DESC')
      .all(client.id);

    const activeOrdersCount = orders.filter((o) => o.order_status === 'ACTIVE' || o.order_status === 'PROCESSING').length;
    const pendingQuotesCount = quotations.filter((q: any) => ['SENT', 'VIEWED'].includes(q.status)).length;
    const acceptedQuotesCount = quotations.filter((q: any) => ['ACCEPTED', 'CONVERTED'].includes(q.status)).length;
    const pendingInvoicesCount = invoices.filter((i) => ['SENT', 'PENDING', 'PARTIALLY_PAID', 'OVERDUE'].includes(i.status)).length;
    const paidInvoicesCount = invoices.filter((i) => i.status === 'PAID').length;
    const outstandingAmount = invoices
      .filter((i) => ['SENT', 'PENDING', 'PARTIALLY_PAID', 'OVERDUE'].includes(i.status))
      .reduce((sum, i) => sum + Math.max(0, Number(i.total_amount) - Number(i.paid_amount || 0)), 0);

    const rzp = getRazorpayConfig();

    res.json({
      client,
      summary: {
        activeServices: activeOrdersCount + projects.length,
        pendingQuotes: pendingQuotesCount,
        acceptedQuotes: acceptedQuotesCount,
        pendingInvoices: pendingInvoicesCount,
        paidInvoices: paidInvoicesCount,
        outstandingAmount,
      },
      projects,
      quotations,
      agreements,
      invoices,
      orders,
      payments,
      supportRequests,
      razorpay: {
        keyId: rzp.keyId || null,
        mode: rzp.mode,
        configured: rzp.isConfigured && !rzp.keyTypeMismatch,
      },
    });
  });

  app.patch('/api/client/profile', requireClient, (req: AuthenticatedRequest, res: Response) => {
    const client = req.authClient!;
    const { contactName, phone, gstin, billingAddress, country } = req.body ?? {};
    const now = new Date().toISOString();

    db.prepare(`
      UPDATE clients
      SET contact_name = ?, phone = ?, gstin = ?, billing_address = ?, country = ?, updated_at = ?
      WHERE id = ?
    `).run(
      String(contactName ?? client.contact_name),
      String(phone ?? client.phone),
      String(gstin ?? client.gstin),
      String(billingAddress ?? client.billing_address),
      String(country ?? client.country),
      now,
      client.id
    );

    const updated = db.prepare('SELECT * FROM clients WHERE id = ?').get(client.id);
    res.json({ client: updated });
  });

  app.get('/api/client/catalog', requireClient, (_req: AuthenticatedRequest, res: Response) => {
    const products = db.prepare("SELECT * FROM products WHERE status = 'ACTIVE' ORDER BY created_at DESC").all();
    const services = db.prepare("SELECT * FROM services WHERE status = 'ACTIVE' ORDER BY created_at DESC").all();
    res.json({ products, services });
  });

  app.post('/api/client/coupons/validate', requireClient, (req: AuthenticatedRequest, res: Response) => {
    const { code } = req.body ?? {};
    if (!code) {
      res.status(400).json({ error: 'Coupon code is required.' });
      return;
    }
    const coupon = db.prepare("SELECT id, code, discount_type, discount_value FROM coupons WHERE code = ? AND status = 'ACTIVE'").get(
      String(code).trim().toUpperCase()
    );
    if (!coupon) {
      res.status(404).json({ error: 'Invalid or expired coupon code.' });
      return;
    }
    res.json({ coupon });
  });

  app.get('/api/client/invoices/:id', requireClient, (req: AuthenticatedRequest, res: Response) => {
    const client = req.authClient!;
    const invoice = db.prepare('SELECT * FROM invoices WHERE id = ?').get(req.params.id) as any;
    if (!invoice) {
      res.status(404).json({ error: 'Invoice not found.' });
      return;
    }
    if (invoice.client_id !== client.id) {
      writeAuditLog({
        actorUserId: req.authUser!.id,
        actorEmail: req.authUser!.email,
        actorRole: 'CLIENT',
        action: 'CROSS_CLIENT_INVOICE_ACCESS_DENIED',
        module: 'Security',
        details: `Client ${client.id} attempted to read invoice ${invoice.id} belonging to ${invoice.client_id}`,
        ipAddress: req.ip || '',
      });
      res.status(403).json({ error: 'Forbidden: This invoice does not belong to your account.' });
      return;
    }
    res.json({ invoice });
  });

  // Client Checkout -> Atlas Order + Invoice + Razorpay Order (all amounts computed strictly on server)
  app.post('/api/client/checkout', requireClient, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const client = req.authClient!;
      const { items, couponCode, billingInfo, acceptedTerms } = req.body ?? {};

      if (!acceptedTerms) {
        res.status(400).json({ error: 'You must accept the applicable Atlas consulting terms before payment.' });
        return;
      }

      if (!Array.isArray(items) || items.length === 0) {
        res.status(400).json({ error: 'Select at least one product or service before checking out.' });
        return;
      }

      const rzpConn = createRazorpayInstance();
      if (!rzpConn) {
        res.status(503).json({ error: 'Razorpay gateway is not properly configured on the server.' });
        return;
      }

      const purchasedProducts: any[] = [];
      const purchasedServices: any[] = [];
      const invoiceItems: any[] = [];

      let subtotal = 0;
      let totalGst = 0;
      let itemDiscountTotal = 0;

      for (const reqItem of items) {
        const qty = Math.max(1, Math.min(100, Math.round(Number(reqItem.quantity || 1))));
        if (reqItem.type === 'product') {
          const prod = db.prepare("SELECT * FROM products WHERE id = ? AND status = 'ACTIVE'").get(String(reqItem.id)) as any;
          if (!prod) {
            res.status(400).json({ error: `Product "${reqItem.id}" is unavailable or inactive.` });
            return;
          }
          const lineBase = Number(prod.price) * qty;
          const lineDiscount = Number(prod.discount || 0) * qty;
          const taxable = Math.max(0, lineBase - lineDiscount);
          const gst = Math.round(taxable * (Number(prod.gst_percent || 0) / 100) * 100) / 100;
          subtotal += lineBase;
          itemDiscountTotal += lineDiscount;
          totalGst += gst;

          purchasedProducts.push({
            id: prod.id,
            code: prod.code,
            name: prod.name,
            quantity: qty,
            unitPrice: prod.price,
            discount: prod.discount,
            gstPercent: prod.gst_percent,
          });
          invoiceItems.push({
            description: `${prod.name} (${prod.code})`,
            quantity: qty,
            unitPrice: prod.price,
            discount: lineDiscount,
            gstPercent: prod.gst_percent,
            taxableValue: taxable,
            gstAmount: gst,
            amount: taxable + gst,
          });
        } else if (reqItem.type === 'service') {
          const srv = db.prepare("SELECT * FROM services WHERE id = ? AND status = 'ACTIVE'").get(String(reqItem.id)) as any;
          if (!srv) {
            res.status(400).json({ error: `Service "${reqItem.id}" is unavailable or inactive.` });
            return;
          }
          const cycle = String(reqItem.billingCycle || srv.pricing_type || srv.duration_billing_cycle || 'One-time');
          const lineBase = Number(srv.base_price) * qty;
          const lineDiscount = Number(srv.discount || 0) * qty;
          const taxable = Math.max(0, lineBase - lineDiscount);
          const gst = Math.round(taxable * (Number(srv.gst_percent || 0) / 100) * 100) / 100;
          subtotal += lineBase;
          itemDiscountTotal += lineDiscount;
          totalGst += gst;

          purchasedServices.push({
            id: srv.id,
            code: srv.code,
            name: srv.name,
            quantity: qty,
            billingCycle: cycle,
            unitPrice: srv.base_price,
            discount: srv.discount,
            gstPercent: srv.gst_percent,
          });
          invoiceItems.push({
            description: `${srv.name} — ${cycle}`,
            quantity: qty,
            unitPrice: srv.base_price,
            discount: lineDiscount,
            gstPercent: srv.gst_percent,
            taxableValue: taxable,
            gstAmount: gst,
            amount: taxable + gst,
          });
        } else {
          res.status(400).json({ error: 'Invalid catalog item type.' });
          return;
        }
      }

      // Coupon discount computed server-side
      let couponDiscount = 0;
      if (couponCode && String(couponCode).trim()) {
        const coupon = db
          .prepare("SELECT * FROM coupons WHERE code = ? AND status = 'ACTIVE'")
          .get(String(couponCode).trim().toUpperCase()) as any;
        if (!coupon) {
          res.status(400).json({ error: 'Invalid or expired coupon code.' });
          return;
        }
        const netAfterItemDisc = Math.max(0, subtotal - itemDiscountTotal);
        if (coupon.discount_type === 'PERCENT') {
          couponDiscount = Math.round(netAfterItemDisc * (Number(coupon.discount_value) / 100) * 100) / 100;
        } else {
          couponDiscount = Math.min(netAfterItemDisc, Number(coupon.discount_value));
        }
      }

      const totalDiscount = Math.round((itemDiscountTotal + couponDiscount) * 100) / 100;
      const totalAmount = Math.max(1, Math.round((subtotal - totalDiscount + totalGst) * 100) / 100);
      const amountPaise = Math.round(totalAmount * 100);

      const now = new Date().toISOString();
      const orderId = generateId('ord');
      const ordCount = (db.prepare('SELECT COUNT(*) as cnt FROM orders').get() as { cnt: number }).cnt;
      const orderNumber = `ATL-ORD-${new Date().getFullYear()}-${String(ordCount + 1).padStart(4, '0')}`;

      const invId = generateId('inv');
      const invCount = (db.prepare('SELECT COUNT(*) as cnt FROM invoices').get() as { cnt: number }).cnt;
      const invoiceNumber = `ATL-INV-${new Date().getFullYear()}-${String(invCount + 1).padStart(4, '0')}`;
      const dueDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

      // Create Razorpay order on server
      const rzpOrder = await rzpConn.client.orders.create({
        amount: amountPaise,
        currency: client.currency || 'INR',
        receipt: `${invoiceNumber}`.slice(0, 40),
        notes: {
          atlasOrderId: orderId,
          atlasInvoiceId: invId,
          clientId: client.id,
          environment: rzpConn.config.mode,
        },
      });

      const billingMeta = {
        companyName: billingInfo?.companyName || client.company_name,
        contactName: billingInfo?.contactName || client.contact_name,
        email: billingInfo?.email || client.email,
        phone: billingInfo?.phone || client.phone,
        gstin: billingInfo?.gstin || client.gstin,
        address: billingInfo?.address || client.billing_address,
      };

      db.prepare(`
        INSERT INTO orders (
          id, order_number, client_id, client_name, products_json, services_json,
          subtotal, discount, gst_amount, total_amount, currency, billing_info_json,
          payment_status, order_status, razorpay_order_id, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PAYMENT_PENDING', 'PAYMENT_PENDING', ?, ?)
      `).run(
        orderId,
        orderNumber,
        client.id,
        client.company_name,
        JSON.stringify(purchasedProducts),
        JSON.stringify(purchasedServices),
        subtotal,
        totalDiscount,
        totalGst,
        totalAmount,
        client.currency || 'INR',
        JSON.stringify(billingMeta),
        rzpOrder.id,
        now
      );

      db.prepare(`
        INSERT INTO invoices (
          id, client_id, order_id, invoice_number, client_name, company_name, client_email,
          client_address, gstin, items_json, subtotal, discount, gst_amount, total_amount,
          paid_amount, currency, status, due_date, razorpay_order_id, notes, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 'PENDING', ?, ?, ?, ?, ?)
      `).run(
        invId,
        client.id,
        orderId,
        invoiceNumber,
        billingMeta.contactName,
        billingMeta.companyName,
        billingMeta.email,
        billingMeta.address,
        billingMeta.gstin,
        JSON.stringify(invoiceItems),
        subtotal,
        totalDiscount,
        totalGst,
        totalAmount,
        client.currency || 'INR',
        dueDate,
        rzpOrder.id,
        `Order ${orderNumber} checkout invoice`,
        now,
        now
      );

      db.prepare(`
        INSERT INTO payments (
          id, client_id, invoice_id, order_id, razorpay_order_id, amount, currency, status, payment_method, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'CREATED', 'Razorpay', ?)
      `).run(generateId('pay'), client.id, invId, orderId, rzpOrder.id, totalAmount, client.currency || 'INR', now);

      createAdminNotification({
        eventType: 'NEW_ORDER',
        title: `New Client Order ${orderNumber}`,
        message: `${client.company_name} initiated checkout for ${client.currency} ${totalAmount.toLocaleString()} (Invoice ${invoiceNumber}).`,
        clientId: client.id,
        clientName: client.company_name,
        relatedRecordType: 'order',
        relatedRecordId: orderId,
      });

      const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
      const invoice = db.prepare('SELECT * FROM invoices WHERE id = ?').get(invId);

      res.status(201).json({
        order,
        invoice,
        razorpayOrder: {
          order_id: rzpOrder.id,
          amount: rzpOrder.amount,
          currency: rzpOrder.currency,
          key_id: rzpConn.config.keyId,
          environment: rzpConn.config.mode,
        },
      });
    } catch (err: any) {
      console.error('[Client checkout error]:', err);
      res.status(500).json({ error: err?.error?.description || err?.message || 'Checkout order creation failed.' });
    }
  });

  // Client PAY INVOICE -> verifies ownership + creates Razorpay order + returns public key_id + order_id
  app.post('/api/client/invoices/:id/create-order', requireClient, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const client = req.authClient!;
      const invoice = db.prepare('SELECT * FROM invoices WHERE id = ?').get(req.params.id) as any;

      if (!invoice) {
        res.status(404).json({ error: 'Invoice not found.' });
        return;
      }

      if (invoice.client_id !== client.id) {
        writeAuditLog({
          actorUserId: req.authUser!.id,
          actorEmail: req.authUser!.email,
          actorRole: 'CLIENT',
          action: 'CROSS_CLIENT_PAYMENT_ATTEMPT',
          module: 'Security',
          details: `Client ${client.id} attempted to pay invoice ${invoice.id} belonging to ${invoice.client_id}`,
          ipAddress: req.ip || '',
        });
        res.status(403).json({ error: 'Forbidden: You may only pay invoices belonging to your organization.' });
        return;
      }

      if (invoice.status === 'PAID' || invoice.status === 'CANCELLED' || invoice.status === 'REFUNDED') {
        res.status(400).json({ error: `Invoice ${invoice.invoice_number} is in ${invoice.status} status and is not payable.` });
        return;
      }

      const balanceDue = Math.max(0, Number(invoice.total_amount) - Number(invoice.paid_amount || 0));
      const amountPaise = Math.round(balanceDue * 100);
      if (amountPaise < 100) {
        res.status(400).json({ error: 'Remaining invoice balance is below the 100 paise Razorpay minimum.' });
        return;
      }

      const rzpConn = createRazorpayInstance();
      if (!rzpConn) {
        res.status(503).json({ error: 'Razorpay payment gateway credentials are not configured on the server.' });
        return;
      }

      const order = await rzpConn.client.orders.create({
        amount: amountPaise,
        currency: invoice.currency || 'INR',
        receipt: `${invoice.invoice_number}-${Date.now()}`.slice(0, 40),
        notes: {
          atlasInvoiceId: invoice.id,
          invoiceNumber: invoice.invoice_number,
          clientId: client.id,
          environment: rzpConn.config.mode,
        },
      });

      const now = new Date().toISOString();
      db.prepare('UPDATE invoices SET razorpay_order_id = ?, updated_at = ? WHERE id = ?').run(order.id, now, invoice.id);
      db.prepare(`
        INSERT INTO payments (
          id, client_id, invoice_id, order_id, razorpay_order_id, amount, currency, status, payment_method, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'CREATED', 'Razorpay', ?)
      `).run(generateId('pay'), client.id, invoice.id, invoice.order_id || null, order.id, balanceDue, invoice.currency, now);

      res.json({
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        key_id: rzpConn.config.keyId,
        environment: rzpConn.config.mode,
        invoice_number: invoice.invoice_number,
        prefill: {
          name: client.contact_name,
          email: client.email,
          contact: client.phone,
        },
      });
    } catch (err: any) {
      console.error('[Create invoice order error]:', err);
      res.status(500).json({ error: err?.error?.description || err?.message || 'Unable to create Razorpay order.' });
    }
  });

  // Client Verify Payment Callback (verifies signature + ownership; checks Razorpay server API; never trusts browser status)
  app.post('/api/client/payments/verify', requireClient, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const client = req.authClient!;
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body ?? {};

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        res.status(400).json({ verified: false, error: 'Missing Razorpay signature verification fields.' });
        return;
      }

      const invoice = db
        .prepare('SELECT * FROM invoices WHERE razorpay_order_id = ?')
        .get(String(razorpay_order_id)) as any;

      if (!invoice) {
        res.status(404).json({ verified: false, error: 'No matching Atlas invoice found for this order.' });
        return;
      }

      if (invoice.client_id !== client.id) {
        res.status(403).json({ verified: false, error: 'Forbidden: Order ownership mismatch.' });
        return;
      }

      const rzpConn = createRazorpayInstance();
      if (!rzpConn) {
        res.status(503).json({ verified: false, error: 'Razorpay credentials not configured.' });
        return;
      }

      const validSig = verifyRazorpaySignature(
        String(razorpay_order_id),
        String(razorpay_payment_id),
        String(razorpay_signature),
        rzpConn.config.keySecret
      );

      if (!validSig) {
        await recordFailedPayment({
          razorpayOrderId: String(razorpay_order_id),
          razorpayPaymentId: String(razorpay_payment_id),
          reason: 'Invalid Razorpay HMAC-SHA256 payment signature.',
          baseUrl: getBaseUrl(req),
        });
        res.status(400).json({ verified: false, error: 'Signature verification failed. Payment not accepted.' });
        return;
      }

      // Query Razorpay server API for authoritative capture state rather than trusting browser claim
      let serverPaymentStatus: string = 'authorized';
      let serverPaymentMethod = 'Razorpay';
      let serverAmountMinor: number | undefined;

      try {
        const fetched = (await rzpConn.client.payments.fetch(String(razorpay_payment_id))) as any;
        if (fetched && fetched.order_id === razorpay_order_id) {
          serverPaymentStatus = fetched.status || 'authorized';
          serverPaymentMethod = (fetched.method || 'razorpay').toUpperCase();
          serverAmountMinor = Number(fetched.amount || 0);
        }
      } catch {
        // Payment ID may be synthetic or webhook delivery pending — keep AUTHORIZED until webhook confirms capture
        serverPaymentStatus = 'authorized';
      }

      if (serverPaymentStatus === 'captured') {
        const result = await finalizeCapturedPayment({
          razorpayOrderId: String(razorpay_order_id),
          razorpayPaymentId: String(razorpay_payment_id),
          amountMinorUnits: serverAmountMinor,
          currency: invoice.currency,
          paymentMethod: serverPaymentMethod,
          source: 'razorpay_server_fetch',
          baseUrl: getBaseUrl(req),
        });

        const updatedInvoice = db.prepare('SELECT * FROM invoices WHERE id = ?').get(invoice.id);
        res.json({
          verified: true,
          captured: true,
          payment_status: 'CAPTURED',
          invoice: updatedInvoice,
          order_id: razorpay_order_id,
          payment_id: razorpay_payment_id,
          alreadyCaptured: result.alreadyCaptured,
        });
        return;
      }

      if (serverPaymentStatus === 'failed') {
        await recordFailedPayment({
          razorpayOrderId: String(razorpay_order_id),
          razorpayPaymentId: String(razorpay_payment_id),
          reason: 'Gateway reported payment failed.',
          baseUrl: getBaseUrl(req),
        });
        res.status(400).json({ verified: false, payment_status: 'FAILED', error: 'Razorpay payment failed.' });
        return;
      }

      // Signature matched, awaiting webhook payment.captured before marking invoice PAID
      db.prepare(`
        UPDATE payments
        SET razorpay_payment_id = ?, status = 'AUTHORIZED', payment_method = ?
        WHERE razorpay_order_id = ? AND status != 'CAPTURED'
      `).run(String(razorpay_payment_id), serverPaymentMethod, String(razorpay_order_id));

      const updatedInvoice = db.prepare('SELECT * FROM invoices WHERE id = ?').get(invoice.id);
      res.json({
        verified: true,
        captured: false,
        awaitingWebhookConfirmation: true,
        payment_status: 'AUTHORIZED',
        invoice: updatedInvoice,
        order_id: razorpay_order_id,
        payment_id: razorpay_payment_id,
        message: 'Signature verified. Awaiting Razorpay webhook capture confirmation to finalize invoice as PAID.',
      });
    } catch (err: any) {
      console.error('[Client verify payment error]:', err);
      res.status(500).json({ verified: false, error: 'Payment verification error.' });
    }
  });

  app.post('/api/client/quotations/:id/respond', requireClient, async (req: AuthenticatedRequest, res: Response) => {
    const client = req.authClient!;
    const { decision } = req.body ?? {};
    if (decision !== 'ACCEPTED' && decision !== 'REJECTED') {
      res.status(400).json({ error: 'Decision must be ACCEPTED or REJECTED.' });
      return;
    }

    const quote = db.prepare('SELECT * FROM quotations WHERE id = ?').get(req.params.id) as any;
    if (!quote) {
      res.status(404).json({ error: 'Quotation not found.' });
      return;
    }
    if (quote.client_id !== client.id) {
      res.status(403).json({ error: 'Forbidden: Quotation does not belong to your account.' });
      return;
    }

    const now = new Date().toISOString();
    db.prepare('UPDATE quotations SET status = ?, updated_at = ? WHERE id = ?').run(decision, now, quote.id);

    if (decision === 'ACCEPTED') {
      await sendTemplatedEmail({
        eventCode: 'QUOTE_ACCEPTED',
        recipient: client.email,
        variables: {
          client_name: client.contact_name,
          company_name: client.company_name,
          quote_number: quote.quote_number,
          total_amount: `${quote.currency} ${Number(quote.total_amount).toLocaleString()}`,
        },
        relatedClientId: client.id,
        relatedQuoteId: quote.id,
      });

      createAdminNotification({
        eventType: 'QUOTE_ACCEPTED',
        title: `Quotation Accepted — ${quote.quote_number}`,
        message: `${client.company_name} accepted Quotation ${quote.quote_number} (${quote.currency} ${Number(quote.total_amount).toLocaleString()}). Ready to convert to Invoice.`,
        clientId: client.id,
        clientName: client.company_name,
        relatedRecordType: 'quotation',
        relatedRecordId: quote.id,
      });
    }

    const updated = db.prepare('SELECT * FROM quotations WHERE id = ?').get(quote.id);
    res.json({ quotation: updated });
  });

  app.post('/api/client/quotations/:id/view', requireClient, (req: AuthenticatedRequest, res: Response) => {
    const client = req.authClient!;
    const quote = db.prepare('SELECT * FROM quotations WHERE id = ?').get(req.params.id) as any;
    if (!quote || quote.client_id !== client.id) {
      res.status(404).json({ error: 'Quotation not found.' });
      return;
    }
    if (quote.status === 'SENT') {
      db.prepare("UPDATE quotations SET status = 'VIEWED', updated_at = ? WHERE id = ?").run(
        new Date().toISOString(),
        quote.id
      );
    }
    res.json({ quotation: db.prepare('SELECT * FROM quotations WHERE id = ?').get(quote.id) });
  });

  app.post('/api/client/support', requireClient, (req: AuthenticatedRequest, res: Response) => {
    const client = req.authClient!;
    const { subject, category, priority, message } = req.body ?? {};
    if (!subject || !message) {
      res.status(400).json({ error: 'Subject and message are required.' });
      return;
    }
    const id = generateId('sup');
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO support_requests (id, client_id, client_name, subject, category, priority, message, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'OPEN', ?, ?)
    `).run(
      id,
      client.id,
      client.company_name,
      String(subject),
      String(category || 'General Advisory'),
      String(priority || 'Normal'),
      String(message),
      now,
      now
    );

    createAdminNotification({
      eventType: 'CLIENT_SUPPORT_REQUEST',
      title: `Client Request: ${subject}`,
      message: `${client.company_name}: ${String(message).slice(0, 140)}`,
      clientId: client.id,
      clientName: client.company_name,
      relatedRecordType: 'support',
      relatedRecordId: id,
    });

    const created = db.prepare('SELECT * FROM support_requests WHERE id = ?').get(id);
    res.status(201).json({ supportRequest: created });
  });

  // =========================================================
  // RAZORPAY AUTHORITATIVE WEBHOOK (Idempotent + HMAC Verified)
  // =========================================================
  app.post('/api/webhooks/razorpay', async (req: Request, res: Response) => {
    try {
      const rzpConfig = getRazorpayConfig();
      const signature = req.headers['x-razorpay-signature'];

      if (!rzpConfig.webhookSecret) {
        res.status(500).json({ error: 'RAZORPAY_WEBHOOK_SECRET is not configured on the server.' });
        return;
      }

      if (!signature || typeof signature !== 'string') {
        res.status(400).json({ error: 'Missing x-razorpay-signature header.' });
        return;
      }

      const rawBody: Buffer = (req as any).rawBody || Buffer.from(JSON.stringify(req.body || {}), 'utf8');
      if (!verifyWebhookSignature(rawBody, signature, rzpConfig.webhookSecret)) {
        writeAuditLog({
          actorEmail: 'razorpay:webhook',
          actorRole: 'SYSTEM',
          action: 'WEBHOOK_SIGNATURE_REJECTED',
          module: 'Security',
          details: 'Invalid x-razorpay-signature on /api/webhooks/razorpay',
          ipAddress: req.ip || '',
        });
        res.status(400).json({ error: 'Invalid Razorpay webhook signature.' });
        return;
      }

      const payload = typeof req.body === 'object' && req.body !== null ? req.body : JSON.parse(rawBody.toString('utf8'));
      const eventType = String(payload.event || '');
      const paymentEntity = payload?.payload?.payment?.entity;
      const orderEntity = payload?.payload?.order?.entity;
      const refundEntity = payload?.payload?.refund?.entity;

      const headerEventId = req.headers['x-razorpay-event-id'];
      const eventId =
        typeof headerEventId === 'string' && headerEventId.trim()
          ? headerEventId.trim()
          : crypto.createHash('sha256').update(rawBody).digest('hex');

      // Duplicate webhook protection (idempotency)
      const existingEvent = db.prepare('SELECT id FROM webhook_events WHERE event_id = ?').get(eventId);
      if (existingEvent) {
        res.status(200).json({ ok: true, duplicate: true, eventId });
        return;
      }

      const rzpOrderId = String(paymentEntity?.order_id || orderEntity?.id || '');
      const rzpPaymentId = String(paymentEntity?.id || refundEntity?.payment_id || '');

      db.prepare(`
        INSERT INTO webhook_events (id, event_id, event_type, razorpay_order_id, razorpay_payment_id, payload_json, processed_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(generateId('whk'), eventId, eventType, rzpOrderId, rzpPaymentId, rawBody.toString('utf8'), new Date().toISOString());

      const baseUrl = getBaseUrl(req);

      if ((eventType === 'payment.captured' || eventType === 'order.paid') && rzpOrderId) {
        // Backup confirmation for paid consultation bookings (if the browser closed before verify ran).
        finalizeConsultationBooking(rzpOrderId, rzpPaymentId);
      }

      if (eventType === 'payment.captured' || eventType === 'order.paid') {
        await finalizeCapturedPayment({
          razorpayOrderId: rzpOrderId,
          razorpayPaymentId: rzpPaymentId,
          amountMinorUnits: Number(paymentEntity?.amount || orderEntity?.amount_paid || 0),
          currency: paymentEntity?.currency || orderEntity?.currency || 'INR',
          paymentMethod: String(paymentEntity?.method || 'Razorpay').toUpperCase(),
          source: 'webhook',
          baseUrl,
        });
      } else if (eventType === 'payment.authorized') {
        if (rzpOrderId) {
          db.prepare(`
            UPDATE payments
            SET razorpay_payment_id = ?, status = 'AUTHORIZED', payment_method = ?
            WHERE razorpay_order_id = ? AND status NOT IN ('CAPTURED', 'REFUNDED')
          `).run(rzpPaymentId, String(paymentEntity?.method || 'Razorpay').toUpperCase(), rzpOrderId);
          writeAuditLog({
            actorEmail: 'razorpay:webhook',
            actorRole: 'SYSTEM',
            action: 'PAYMENT_AUTHORIZED',
            module: 'Payments',
            details: `Payment ${rzpPaymentId} authorized for order ${rzpOrderId}; awaiting capture confirmation.`,
          });
        }
      } else if (eventType === 'payment.failed') {
        await recordFailedPayment({
          razorpayOrderId: rzpOrderId,
          razorpayPaymentId: rzpPaymentId,
          reason: paymentEntity?.error_description || paymentEntity?.error_reason || 'Payment failed',
          baseUrl,
        });
      } else if (eventType === 'refund.processed' || eventType === 'refund.created') {
        await processRefundUpdate({
          razorpayPaymentId: rzpPaymentId,
          refundId: String(refundEntity?.id || generateId('rfnd')),
          refundAmountMinor: Number(refundEntity?.amount || 0),
          baseUrl,
        });
      }

      res.status(200).json({ ok: true, processed: true, eventType, eventId });
    } catch (err: any) {
      console.error('[Webhook error]:', err);
      res.status(500).json({ error: 'Webhook processing error.' });
    }
  });

  // =========================================================
  // ADMIN PORTAL ROUTES (Strictly Role-Based Authorization)
  // =========================================================
  app.get('/api/admin/overview', requireStaff('dashboard:view'), (_req: AuthenticatedRequest, res: Response) => {
    const clients = db.prepare('SELECT * FROM clients ORDER BY created_at DESC').all();
    const leads = db.prepare('SELECT * FROM leads ORDER BY created_at DESC').all();
    const invoices = db.prepare('SELECT * FROM invoices ORDER BY created_at DESC').all() as any[];
    const payments = db.prepare('SELECT * FROM payments ORDER BY created_at DESC').all() as any[];
    const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
    const quotations = db.prepare('SELECT * FROM quotations ORDER BY created_at DESC').all();
    const projects = db.prepare('SELECT * FROM projects ORDER BY created_at DESC').all();

    const totalRevenue = payments
      .filter((p) => p.status === 'CAPTURED')
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const outstandingAmount = invoices
      .filter((i) => ['SENT', 'PENDING', 'PARTIALLY_PAID', 'OVERDUE'].includes(i.status))
      .reduce((sum, i) => sum + Math.max(0, Number(i.total_amount) - Number(i.paid_amount || 0)), 0);

    const unreadNotifications = (
      db.prepare('SELECT COUNT(*) as cnt FROM notifications WHERE is_read = 0').get() as { cnt: number }
    ).cnt;

    res.json({
      kpis: {
        totalClients: clients.length,
        totalLeads: leads.length,
        totalInvoices: invoices.length,
        totalOrders: orders.length,
        totalQuotations: quotations.length,
        totalProjects: projects.length,
        totalRevenue,
        outstandingAmount,
        unreadNotifications,
      },
    });
  });

  // --- TEAM USER MANAGEMENT ---
  app.get('/api/admin/users', requireStaff('team:read'), (_req: AuthenticatedRequest, res: Response) => {
    const users = db
      .prepare('SELECT id, name, email, role, status, must_reset_password, created_at, last_login FROM users ORDER BY created_at DESC')
      .all();
    res.json({ users });
  });

  app.post('/api/admin/users', requireStaff('team:manage'), (req: AuthenticatedRequest, res: Response) => {
    const { name, email, password, role, forceReset } = req.body ?? {};
    if (!name || !email || !password || !role) {
      res.status(400).json({ error: 'Name, email, password, and role are required.' });
      return;
    }
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(String(email).trim().toLowerCase());
    if (existing) {
      res.status(409).json({ error: 'A user with this email already exists.' });
      return;
    }
    const id = generateId('usr');
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO users (id, name, email, password_hash, role, status, must_reset_password, created_at)
      VALUES (?, ?, ?, ?, ?, 'ACTIVE', ?, ?)
    `).run(id, String(name), String(email).trim().toLowerCase(), hashPassword(String(password)), String(role), forceReset ? 1 : 0, now);

    writeAuditLog({
      actorUserId: req.authUser!.id,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'CREATE_USER',
      module: 'Team',
      details: `Created user ${email} with role ${role}`,
      ipAddress: req.ip || '',
    });

    const created = db
      .prepare('SELECT id, name, email, role, status, must_reset_password, created_at, last_login FROM users WHERE id = ?')
      .get(id);
    res.status(201).json({ user: created });
  });

  app.patch('/api/admin/users/:id', requireStaff('team:manage'), async (req: AuthenticatedRequest, res: Response) => {
    const { name, role, status, resetPassword, forcePasswordReset, revokeSessions } = req.body ?? {};
    const target = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id) as DbUser | undefined;
    if (!target) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    if (name !== undefined) {
      db.prepare('UPDATE users SET name = ? WHERE id = ?').run(String(name), target.id);
    }
    if (role !== undefined) {
      db.prepare('UPDATE users SET role = ? WHERE id = ?').run(String(role), target.id);
    }
    if (status !== undefined) {
      db.prepare('UPDATE users SET status = ? WHERE id = ?').run(String(status), target.id);
      if (status === 'INACTIVE') revokeAllUserSessions(target.id);
    }
    if (resetPassword && String(resetPassword).length >= 6) {
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(String(resetPassword)), target.id);
      const loginPath = target.role === 'CLIENT' ? '/client/login' : '/admin/login';
      await sendTemplatedEmail({
        eventCode: 'PASSWORD_RESET',
        recipient: target.email,
        variables: {
          client_name: target.name,
          user_id: target.email,
          temp_password: String(resetPassword),
          login_url: `${getBaseUrl(req)}${loginPath}`,
        },
      });
    }
    if (forcePasswordReset !== undefined) {
      db.prepare('UPDATE users SET must_reset_password = ? WHERE id = ?').run(forcePasswordReset ? 1 : 0, target.id);
    }
    if (revokeSessions) {
      revokeAllUserSessions(target.id);
    }

    writeAuditLog({
      actorUserId: req.authUser!.id,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'UPDATE_USER',
      module: 'Team',
      details: `Updated user ${target.email} (role/status/password/sessions)`,
      ipAddress: req.ip || '',
    });

    const updated = db
      .prepare('SELECT id, name, email, role, status, must_reset_password, created_at, last_login FROM users WHERE id = ?')
      .get(target.id);
    res.json({ user: updated });
  });

  // --- CLIENT ONBOARDING & MANAGEMENT ---
  app.get('/api/admin/clients', requireStaff('clients:read'), (_req: AuthenticatedRequest, res: Response) => {
    const clients = db
      .prepare(`
        SELECT c.*, u.status as user_status, u.last_login, u.must_reset_password
        FROM clients c
        JOIN users u ON u.id = c.user_id
        ORDER BY c.created_at DESC
      `)
      .all();
    res.json({ clients });
  });

  app.post('/api/admin/clients', requireStaff('clients:write'), async (req: AuthenticatedRequest, res: Response) => {
    const {
      companyName,
      contactPerson,
      email,
      phone,
      gstin,
      billingAddress,
      country,
      currency,
      serviceCategory,
      assignedTeamMember,
      notes,
      initialPassword,
      forcePasswordReset,
    } = req.body ?? {};

    if (!companyName || !contactPerson || !email) {
      res.status(400).json({ error: 'Company Name, Contact Person, and Email are required.' });
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
    if (existing) {
      res.status(409).json({ error: 'A user account with this email already exists.' });
      return;
    }

    const tempPassword = initialPassword && String(initialPassword).trim() ? String(initialPassword).trim() : generateTempPassword();
    const userId = generateId('usr');
    const clientId = generateId('cli');
    const countRow = db.prepare('SELECT COUNT(*) as cnt FROM clients').get() as { cnt: number };
    const clientCode = `ATL-CL-${String((countRow?.cnt || 0) + 1).padStart(3, '0')}`;
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO users (id, name, email, password_hash, role, status, must_reset_password, created_at)
      VALUES (?, ?, ?, ?, 'CLIENT', 'ACTIVE', ?, ?)
    `).run(userId, String(contactPerson), normalizedEmail, hashPassword(tempPassword), forcePasswordReset !== false ? 1 : 0, now);

    db.prepare(`
      INSERT INTO clients (
        id, user_id, client_code, company_name, contact_name, email, phone, gstin,
        billing_address, country, currency, service_category, assigned_team_member, notes, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?, ?)
    `).run(
      clientId,
      userId,
      clientCode,
      String(companyName),
      String(contactPerson),
      normalizedEmail,
      String(phone || ''),
      String(gstin || ''),
      String(billingAddress || ''),
      String(country || 'India'),
      String(currency || 'INR'),
      String(serviceCategory || ''),
      String(assignedTeamMember || req.authUser!.name),
      String(notes || ''),
      now,
      now
    );

    const baseUrl = getBaseUrl(req);
    await sendTemplatedEmail({
      eventCode: 'CLIENT_WELCOME',
      recipient: normalizedEmail,
      variables: {
        client_name: String(contactPerson),
        company_name: String(companyName),
        user_id: normalizedEmail,
        login_url: `${baseUrl}/client/login`,
        temp_password: tempPassword,
      },
      relatedClientId: clientId,
    });

    createAdminNotification({
      eventType: 'NEW_CLIENT',
      title: `New Client Onboarded — ${companyName}`,
      message: `${companyName} (${contactPerson}) created by ${req.authUser!.name}. Welcome email dispatched.`,
      clientId,
      clientName: String(companyName),
      relatedRecordType: 'client',
      relatedRecordId: clientId,
    });

    writeAuditLog({
      actorUserId: req.authUser!.id,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'CREATE_CLIENT',
      module: 'Clients',
      details: `Onboarded client ${clientCode} (${companyName})`,
      ipAddress: req.ip || '',
    });

    const createdClient = db.prepare('SELECT * FROM clients WHERE id = ?').get(clientId);
    res.status(201).json({
      client: createdClient,
      onboardingCredentials: {
        userId: normalizedEmail,
        tempPassword,
        loginUrl: `${baseUrl}/client/login`,
        mustResetPassword: forcePasswordReset !== false,
      },
    });
  });

  app.patch('/api/admin/clients/:id', requireStaff('clients:write'), (req: AuthenticatedRequest, res: Response) => {
    const target = db.prepare('SELECT * FROM clients WHERE id = ?').get(req.params.id) as DbClient | undefined;
    if (!target) {
      res.status(404).json({ error: 'Client not found.' });
      return;
    }

    const { status, companyName, contactName, phone, gstin, billingAddress, serviceCategory, assignedTeamMember, notes } =
      req.body ?? {};
    const now = new Date().toISOString();

    db.prepare(`
      UPDATE clients
      SET company_name = ?, contact_name = ?, phone = ?, gstin = ?, billing_address = ?,
          service_category = ?, assigned_team_member = ?, notes = ?, status = ?, updated_at = ?
      WHERE id = ?
    `).run(
      String(companyName ?? target.company_name),
      String(contactName ?? target.contact_name),
      String(phone ?? target.phone),
      String(gstin ?? target.gstin),
      String(billingAddress ?? target.billing_address),
      String(serviceCategory ?? target.service_category),
      String(assignedTeamMember ?? target.assigned_team_member),
      String(notes ?? target.notes),
      String(status ?? target.status),
      now,
      target.id
    );

    if (status === 'INACTIVE' || status === 'ACTIVE') {
      db.prepare('UPDATE users SET status = ? WHERE id = ?').run(status, target.user_id);
      if (status === 'INACTIVE') revokeAllUserSessions(target.user_id);
    }

    writeAuditLog({
      actorUserId: req.authUser!.id,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'UPDATE_CLIENT',
      module: 'Clients',
      details: `Updated client ${target.company_name} (status: ${status ?? target.status})`,
      ipAddress: req.ip || '',
    });

    const updated = db.prepare('SELECT * FROM clients WHERE id = ?').get(target.id);
    res.json({ client: updated });
  });

  // --- PRODUCTS & SERVICES CRUD ---
  app.get('/api/admin/catalog', requireStaff('catalog:read'), (_req: AuthenticatedRequest, res: Response) => {
    const products = db.prepare('SELECT * FROM products ORDER BY created_at DESC').all();
    const services = db.prepare('SELECT * FROM services ORDER BY created_at DESC').all();
    const coupons = db.prepare('SELECT * FROM coupons ORDER BY created_at DESC').all();
    res.json({ products, services, coupons });
  });

  app.post('/api/admin/products', requireStaff('catalog:write'), (req: AuthenticatedRequest, res: Response) => {
    const { name, code, description, category, image, price, gstPercent, discount, stock, status } = req.body ?? {};
    if (!name || !code) {
      res.status(400).json({ error: 'Product Name and Product Code are required.' });
      return;
    }
    const id = generateId('prd');
    const now = new Date().toISOString();
    const p = Number(price || 0);
    const d = Number(discount || 0);
    const gst = Number(gstPercent ?? 18);
    const taxable = calcFinalPrice(p, d);
    const finalPrice = Math.round((taxable + taxable * (gst / 100)) * 100) / 100;

    db.prepare(`
      INSERT INTO products (id, name, code, description, category, image, price, gst_percent, discount, final_price, stock, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, String(name), String(code), String(description || ''), String(category || 'Digital Products'), String(image || ''), p, gst, d, finalPrice, Number(stock ?? 999), String(status || 'ACTIVE'), now, now);

    res.status(201).json({ product: db.prepare('SELECT * FROM products WHERE id = ?').get(id) });
  });

  app.patch('/api/admin/products/:id', requireStaff('catalog:write'), (req: AuthenticatedRequest, res: Response) => {
    const target = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id) as any;
    if (!target) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const { name, code, description, category, image, price, gstPercent, discount, stock, status } = req.body ?? {};
    const p = Number(price ?? target.price);
    const d = Number(discount ?? target.discount);
    const gst = Number(gstPercent ?? target.gst_percent);
    const taxable = calcFinalPrice(p, d);
    const finalPrice = Math.round((taxable + taxable * (gst / 100)) * 100) / 100;

    db.prepare(`
      UPDATE products
      SET name = ?, code = ?, description = ?, category = ?, image = ?, price = ?, gst_percent = ?, discount = ?, final_price = ?, stock = ?, status = ?, updated_at = ?
      WHERE id = ?
    `).run(
      String(name ?? target.name),
      String(code ?? target.code),
      String(description ?? target.description),
      String(category ?? target.category),
      String(image ?? target.image),
      p,
      gst,
      d,
      finalPrice,
      Number(stock ?? target.stock),
      String(status ?? target.status),
      new Date().toISOString(),
      target.id
    );
    res.json({ product: db.prepare('SELECT * FROM products WHERE id = ?').get(target.id) });
  });

  app.delete('/api/admin/products/:id', requireStaff('catalog:write'), (req: AuthenticatedRequest, res: Response) => {
    db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
    res.json({ ok: true });
  });

  app.post('/api/admin/services', requireStaff('catalog:write'), (req: AuthenticatedRequest, res: Response) => {
    const { name, code, description, category, serviceType, pricingType, basePrice, gstPercent, discount, durationBillingCycle, status } =
      req.body ?? {};
    if (!name || !code) {
      res.status(400).json({ error: 'Service Name and Service Code are required.' });
      return;
    }
    const id = generateId('srv');
    const now = new Date().toISOString();
    const p = Number(basePrice || 0);
    const d = Number(discount || 0);
    const gst = Number(gstPercent ?? 18);
    const taxable = calcFinalPrice(p, d);
    const finalPrice = Math.round((taxable + taxable * (gst / 100)) * 100) / 100;

    db.prepare(`
      INSERT INTO services (id, name, code, description, category, service_type, pricing_type, base_price, gst_percent, discount, final_price, duration_billing_cycle, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      String(name),
      String(code),
      String(description || ''),
      String(category || 'Strategy Consulting'),
      String(serviceType || 'Consulting'),
      String(pricingType || 'One-time'),
      p,
      gst,
      d,
      finalPrice,
      String(durationBillingCycle || pricingType || 'One-time'),
      String(status || 'ACTIVE'),
      now,
      now
    );

    res.status(201).json({ service: db.prepare('SELECT * FROM services WHERE id = ?').get(id) });
  });

  app.patch('/api/admin/services/:id', requireStaff('catalog:write'), (req: AuthenticatedRequest, res: Response) => {
    const target = db.prepare('SELECT * FROM services WHERE id = ?').get(req.params.id) as any;
    if (!target) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    const { name, code, description, category, serviceType, pricingType, basePrice, gstPercent, discount, durationBillingCycle, status } =
      req.body ?? {};
    const p = Number(basePrice ?? target.base_price);
    const d = Number(discount ?? target.discount);
    const gst = Number(gstPercent ?? target.gst_percent);
    const taxable = calcFinalPrice(p, d);
    const finalPrice = Math.round((taxable + taxable * (gst / 100)) * 100) / 100;

    db.prepare(`
      UPDATE services
      SET name = ?, code = ?, description = ?, category = ?, service_type = ?, pricing_type = ?, base_price = ?, gst_percent = ?, discount = ?, final_price = ?, duration_billing_cycle = ?, status = ?, updated_at = ?
      WHERE id = ?
    `).run(
      String(name ?? target.name),
      String(code ?? target.code),
      String(description ?? target.description),
      String(category ?? target.category),
      String(serviceType ?? target.service_type),
      String(pricingType ?? target.pricing_type),
      p,
      gst,
      d,
      finalPrice,
      String(durationBillingCycle ?? target.duration_billing_cycle),
      String(status ?? target.status),
      new Date().toISOString(),
      target.id
    );
    res.json({ service: db.prepare('SELECT * FROM services WHERE id = ?').get(target.id) });
  });

  app.delete('/api/admin/services/:id', requireStaff('catalog:write'), (req: AuthenticatedRequest, res: Response) => {
    db.prepare('DELETE FROM services WHERE id = ?').run(req.params.id);
    res.json({ ok: true });
  });

  app.post('/api/admin/coupons', requireStaff('catalog:write'), (req: AuthenticatedRequest, res: Response) => {
    const { code, discountType, discountValue } = req.body ?? {};
    if (!code || Number(discountValue) <= 0) {
      res.status(400).json({ error: 'Valid coupon code and discount value required.' });
      return;
    }
    const id = generateId('cpn');
    db.prepare(`
      INSERT INTO coupons (id, code, discount_type, discount_value, status, created_at)
      VALUES (?, ?, ?, ?, 'ACTIVE', ?)
    `).run(id, String(code).trim().toUpperCase(), discountType === 'FLAT' ? 'FLAT' : 'PERCENT', Number(discountValue), new Date().toISOString());
    res.status(201).json({ coupon: db.prepare('SELECT * FROM coupons WHERE id = ?').get(id) });
  });

  // --- QUOTATIONS & CONVERT TO INVOICE ---
  app.get('/api/admin/quotations', requireStaff('quotations:read'), (_req: AuthenticatedRequest, res: Response) => {
    const quotations = db.prepare('SELECT * FROM quotations ORDER BY created_at DESC').all();
    res.json({ quotations });
  });

  app.post('/api/admin/quotations', requireStaff('quotations:write'), async (req: AuthenticatedRequest, res: Response) => {
    const { clientId, items, discount, gstRate, currency, terms, validityDate, notes, status } = req.body ?? {};
    const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(String(clientId)) as DbClient | undefined;
    if (!client) {
      res.status(404).json({ error: 'Target client not found.' });
      return;
    }
    const lineItems = Array.isArray(items) && items.length > 0 ? items : [];
    if (lineItems.length === 0) {
      res.status(400).json({ error: 'At least one quotation line item is required.' });
      return;
    }

    const subtotal = lineItems.reduce((sum: number, it: any) => sum + Number(it.quantity || 1) * Number(it.unitPrice || 0), 0);
    const disc = Number(discount || 0);
    const taxable = Math.max(0, subtotal - disc);
    const gstPct = Number(gstRate ?? 18);
    const gstAmount = Math.round(taxable * (gstPct / 100) * 100) / 100;
    const totalAmount = Math.round((taxable + gstAmount) * 100) / 100;
    const count = (db.prepare('SELECT COUNT(*) as cnt FROM quotations').get() as { cnt: number }).cnt;
    const quoteNumber = `ATL-QT-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const id = generateId('qt');
    const now = new Date().toISOString();
    const cur = String(currency || client.currency || 'INR');
    const finalStatus = String(status || 'SENT');

    db.prepare(`
      INSERT INTO quotations (
        id, quote_number, client_id, client_name, company_name, client_email,
        items_json, subtotal, discount, gst_amount, total_amount, currency,
        terms, validity_date, notes, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      quoteNumber,
      client.id,
      client.contact_name,
      client.company_name,
      client.email,
      JSON.stringify(lineItems),
      subtotal,
      disc,
      gstAmount,
      totalAmount,
      cur,
      String(terms || 'Net 15 days upon acceptance.'),
      String(validityDate || new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10)),
      String(notes || ''),
      finalStatus,
      now,
      now
    );

    if (finalStatus !== 'DRAFT') {
      await sendTemplatedEmail({
        eventCode: 'QUOTE_CREATED',
        recipient: client.email,
        variables: {
          client_name: client.contact_name,
          quote_number: quoteNumber,
          items_summary: lineItems.map((i: any) => `${i.description} (x${i.quantity})`).join(', '),
          subtotal: `${cur} ${subtotal.toLocaleString()}`,
          gst_amount: `${cur} ${gstAmount.toLocaleString()}`,
          total_amount: `${cur} ${totalAmount.toLocaleString()}`,
          validity_date: String(validityDate || ''),
          portal_url: `${getBaseUrl(req)}/client/dashboard`,
        },
        relatedClientId: client.id,
        relatedQuoteId: id,
      });
    }

    createAdminNotification({
      eventType: 'NEW_QUOTE',
      title: `Quotation Created — ${quoteNumber}`,
      message: `Prepared for ${client.company_name} (${cur} ${totalAmount.toLocaleString()}).`,
      clientId: client.id,
      clientName: client.company_name,
      relatedRecordType: 'quotation',
      relatedRecordId: id,
    });

    res.status(201).json({ quotation: db.prepare('SELECT * FROM quotations WHERE id = ?').get(id) });
  });

  app.patch('/api/admin/quotations/:id', requireStaff('quotations:write'), async (req: AuthenticatedRequest, res: Response) => {
    const target = db.prepare('SELECT * FROM quotations WHERE id = ?').get(req.params.id) as any;
    if (!target) {
      res.status(404).json({ error: 'Quotation not found.' });
      return;
    }
    const { items, discount, gstRate, status, terms, validityDate, notes } = req.body ?? {};
    const lineItems = Array.isArray(items) ? items : JSON.parse(target.items_json);
    const subtotal = lineItems.reduce((sum: number, it: any) => sum + Number(it.quantity || 1) * Number(it.unitPrice || 0), 0);
    const disc = discount !== undefined ? Number(discount) : Number(target.discount);
    const taxable = Math.max(0, subtotal - disc);
    const gstAmount =
      gstRate !== undefined ? Math.round(taxable * (Number(gstRate) / 100) * 100) / 100 : Number(target.gst_amount);
    const totalAmount = Math.round((taxable + gstAmount) * 100) / 100;
    const now = new Date().toISOString();

    db.prepare(`
      UPDATE quotations
      SET items_json = ?, subtotal = ?, discount = ?, gst_amount = ?, total_amount = ?, status = ?, terms = ?, validity_date = ?, notes = ?, updated_at = ?
      WHERE id = ?
    `).run(
      JSON.stringify(lineItems),
      subtotal,
      disc,
      gstAmount,
      totalAmount,
      String(status ?? target.status),
      String(terms ?? target.terms),
      String(validityDate ?? target.validity_date),
      String(notes ?? target.notes),
      now,
      target.id
    );

    await sendTemplatedEmail({
      eventCode: 'QUOTE_UPDATED',
      recipient: target.client_email,
      variables: {
        client_name: target.client_name,
        quote_number: target.quote_number,
        total_amount: `${target.currency} ${totalAmount.toLocaleString()}`,
        validity_date: String(validityDate ?? target.validity_date),
        portal_url: `${getBaseUrl(req)}/client/dashboard`,
      },
      relatedClientId: target.client_id,
      relatedQuoteId: target.id,
    });

    res.json({ quotation: db.prepare('SELECT * FROM quotations WHERE id = ?').get(target.id) });
  });

  app.post('/api/admin/quotations/:id/convert', requireStaff('invoices:write'), async (req: AuthenticatedRequest, res: Response) => {
    const quote = db.prepare('SELECT * FROM quotations WHERE id = ?').get(req.params.id) as any;
    if (!quote) {
      res.status(404).json({ error: 'Quotation not found.' });
      return;
    }
    const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(quote.client_id) as unknown as DbClient | undefined;
    if (!client) {
      res.status(404).json({ error: 'Client record not found for quotation.' });
      return;
    }
    const invCount = (db.prepare('SELECT COUNT(*) as cnt FROM invoices').get() as { cnt: number }).cnt;
    const invoiceNumber = `ATL-INV-${new Date().getFullYear()}-${String(invCount + 1).padStart(4, '0')}`;
    const invId = generateId('inv');
    const now = new Date().toISOString();
    const dueDate = new Date(Date.now() + 15 * 86400_000).toISOString().slice(0, 10);

    db.prepare(`
      INSERT INTO invoices (
        id, client_id, quotation_id, invoice_number, client_name, company_name, client_email,
        client_address, gstin, items_json, subtotal, discount, gst_amount, total_amount,
        paid_amount, currency, status, due_date, notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 'SENT', ?, ?, ?, ?)
    `).run(
      invId,
      client.id,
      quote.id,
      invoiceNumber,
      client.contact_name,
      client.company_name,
      client.email,
      client.billing_address,
      client.gstin,
      quote.items_json,
      quote.subtotal,
      quote.discount,
      quote.gst_amount,
      quote.total_amount,
      quote.currency,
      dueDate,
      `Converted from accepted quotation ${quote.quote_number}`,
      now,
      now
    );

    db.prepare("UPDATE quotations SET status = 'CONVERTED', updated_at = ? WHERE id = ?").run(now, quote.id);

    await sendTemplatedEmail({
      eventCode: 'INVOICE_CREATED',
      recipient: client.email,
      variables: {
        client_name: client.contact_name,
        invoice_number: invoiceNumber,
        subtotal: `${quote.currency} ${quote.subtotal.toLocaleString()}`,
        gst_amount: `${quote.currency} ${quote.gst_amount.toLocaleString()}`,
        total_amount: `${quote.currency} ${quote.total_amount.toLocaleString()}`,
        due_date: dueDate,
        status: 'SENT',
        payment_url: `${getBaseUrl(req)}/client/dashboard`,
      },
      relatedClientId: client.id,
      relatedInvoiceId: invId,
      relatedQuoteId: quote.id,
    });

    createAdminNotification({
      eventType: 'NEW_INVOICE',
      title: `Invoice Generated from Quote — ${invoiceNumber}`,
      message: `${quote.quote_number} converted to Invoice ${invoiceNumber} for ${client.company_name}.`,
      clientId: client.id,
      clientName: client.company_name,
      relatedRecordType: 'invoice',
      relatedRecordId: invId,
    });

    res.status(201).json({ invoice: db.prepare('SELECT * FROM invoices WHERE id = ?').get(invId) });
  });

  // --- AGREEMENTS & PROJECTS ---
  app.get('/api/admin/agreements', requireStaff('clients:read'), (_req: AuthenticatedRequest, res: Response) => {
    res.json({ agreements: db.prepare('SELECT * FROM agreements ORDER BY created_at DESC').all() });
  });

  app.post('/api/admin/agreements', requireStaff('clients:write'), (req: AuthenticatedRequest, res: Response) => {
    const { clientId, title, type, status, effectiveDate, expiryDate, summary } = req.body ?? {};
    const id = generateId('agr');
    const refCode = `ATL-${type || 'MSA'}-${Date.now().toString().slice(-5)}`;
    db.prepare(`
      INSERT INTO agreements (id, client_id, title, type, reference_code, status, effective_date, expiry_date, summary, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      String(clientId),
      String(title || 'Master Services Agreement'),
      String(type || 'MSA'),
      refCode,
      String(status || 'SENT'),
      String(effectiveDate || new Date().toISOString().slice(0, 10)),
      String(expiryDate || ''),
      String(summary || ''),
      new Date().toISOString()
    );
    res.status(201).json({ agreement: db.prepare('SELECT * FROM agreements WHERE id = ?').get(id) });
  });

  app.get('/api/admin/projects', requireStaff('projects:read'), (_req: AuthenticatedRequest, res: Response) => {
    res.json({ projects: db.prepare('SELECT * FROM projects ORDER BY created_at DESC').all() });
  });

  app.post('/api/admin/projects', requireStaff('projects:write'), (req: AuthenticatedRequest, res: Response) => {
    const { clientId, projectName, serviceCategory, contractValue, currency, startDate, expectedCompletionDate, projectManager, deliverables, notes } =
      req.body ?? {};
    const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(String(clientId)) as DbClient | undefined;
    if (!client) {
      res.status(404).json({ error: 'Client not found.' });
      return;
    }
    const cnt = (db.prepare('SELECT COUNT(*) as cnt FROM projects').get() as { cnt: number }).cnt;
    const projectCode = `ATL-PRJ-${String(cnt + 1).padStart(3, '0')}`;
    const id = generateId('prj');
    db.prepare(`
      INSERT INTO projects (id, project_code, client_id, client_name, project_name, service_category, contract_value, currency, start_date, expected_completion_date, project_manager, status, progress_percentage, deliverables_json, notes, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'In Progress', 10, ?, ?, ?)
    `).run(
      id,
      projectCode,
      client.id,
      client.company_name,
      String(projectName),
      String(serviceCategory || ''),
      Number(contractValue || 0),
      String(currency || client.currency || 'INR'),
      String(startDate || new Date().toISOString().slice(0, 10)),
      String(expectedCompletionDate || new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10)),
      String(projectManager || req.authUser!.name),
      JSON.stringify(Array.isArray(deliverables) ? deliverables : []),
      String(notes || ''),
      new Date().toISOString()
    );
    res.status(201).json({ project: db.prepare('SELECT * FROM projects WHERE id = ?').get(id) });
  });

  // --- INVOICES MANAGEMENT ---
  app.get('/api/admin/invoices', requireStaff('invoices:read'), (_req: AuthenticatedRequest, res: Response) => {
    const invoices = db.prepare('SELECT * FROM invoices ORDER BY created_at DESC').all();
    res.json({ invoices });
  });

  app.post('/api/admin/invoices', requireStaff('invoices:write'), async (req: AuthenticatedRequest, res: Response) => {
    const { clientId, items, discount, gstRate, currency, dueDate, status, notes } = req.body ?? {};
    const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(String(clientId)) as DbClient | undefined;
    if (!client) {
      res.status(404).json({ error: 'Client not found.' });
      return;
    }
    const lineItems = Array.isArray(items) && items.length > 0 ? items : [];
    if (lineItems.length === 0) {
      res.status(400).json({ error: 'At least one invoice item is required.' });
      return;
    }
    const subtotal = lineItems.reduce((sum: number, it: any) => sum + Number(it.quantity || 1) * Number(it.unitPrice || 0), 0);
    const disc = Number(discount || 0);
    const taxable = Math.max(0, subtotal - disc);
    const gstAmount = Math.round(taxable * (Number(gstRate ?? 18) / 100) * 100) / 100;
    const totalAmount = Math.round((taxable + gstAmount) * 100) / 100;

    const invCount = (db.prepare('SELECT COUNT(*) as cnt FROM invoices').get() as { cnt: number }).cnt;
    const invoiceNumber = `ATL-INV-${new Date().getFullYear()}-${String(invCount + 1).padStart(4, '0')}`;
    const invId = generateId('inv');
    const now = new Date().toISOString();
    const cur = String(currency || client.currency || 'INR');
    const invStatus = String(status || 'SENT');
    const finalDue = String(dueDate || new Date(Date.now() + 15 * 86400_000).toISOString().slice(0, 10));

    db.prepare(`
      INSERT INTO invoices (
        id, client_id, invoice_number, client_name, company_name, client_email,
        client_address, gstin, items_json, subtotal, discount, gst_amount, total_amount,
        paid_amount, currency, status, due_date, notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?)
    `).run(
      invId,
      client.id,
      invoiceNumber,
      client.contact_name,
      client.company_name,
      client.email,
      client.billing_address,
      client.gstin,
      JSON.stringify(lineItems),
      subtotal,
      disc,
      gstAmount,
      totalAmount,
      cur,
      invStatus,
      finalDue,
      String(notes || ''),
      now,
      now
    );

    if (invStatus !== 'DRAFT') {
      await sendTemplatedEmail({
        eventCode: 'INVOICE_CREATED',
        recipient: client.email,
        variables: {
          client_name: client.contact_name,
          invoice_number: invoiceNumber,
          subtotal: `${cur} ${subtotal.toLocaleString()}`,
          gst_amount: `${cur} ${gstAmount.toLocaleString()}`,
          total_amount: `${cur} ${totalAmount.toLocaleString()}`,
          due_date: finalDue,
          status: invStatus,
          payment_url: `${getBaseUrl(req)}/client/dashboard`,
        },
        relatedClientId: client.id,
        relatedInvoiceId: invId,
      });
    }

    createAdminNotification({
      eventType: 'NEW_INVOICE',
      title: `Invoice Created — ${invoiceNumber}`,
      message: `Issued to ${client.company_name} for ${cur} ${totalAmount.toLocaleString()}.`,
      clientId: client.id,
      clientName: client.company_name,
      relatedRecordType: 'invoice',
      relatedRecordId: invId,
    });

    writeAuditLog({
      actorUserId: req.authUser!.id,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'CREATE_INVOICE',
      module: 'Invoices',
      details: `Issued invoice ${invoiceNumber} for ${client.company_name} (${cur} ${totalAmount})`,
      ipAddress: req.ip || '',
    });

    res.status(201).json({ invoice: db.prepare('SELECT * FROM invoices WHERE id = ?').get(invId) });
  });

  // Manual edit of an open invoice: discount (amount or %), due date and notes. Every change is stored with before/after.
  app.patch('/api/admin/invoices/:id', requireStaff('invoices:write'), (req: AuthenticatedRequest, res: Response) => {
    const inv = db.prepare('SELECT * FROM invoices WHERE id = ?').get(req.params.id) as any;
    if (!inv) {
      res.status(404).json({ error: 'Invoice not found.' });
      return;
    }
    if (['PAID', 'CANCELLED', 'VOID', 'REFUNDED'].includes(String(inv.status).toUpperCase())) {
      res.status(409).json({ error: `A ${String(inv.status).toLowerCase()} invoice cannot be edited.` });
      return;
    }

    const { discount, discountType, reason, dueDate, notes } = req.body ?? {};
    let items: any[] = [];
    try {
      items = JSON.parse(inv.items_json || '[]');
    } catch {
      items = [];
    }
    const itemsTotal = items.reduce((sum: number, it: any) => sum + Number(it.quantity || 1) * Number(it.unitPrice || 0), 0);
    const subtotal = itemsTotal > 0 ? itemsTotal : Number(inv.subtotal || 0);
    const oldDiscount = Number(inv.discount || 0);
    const oldTotal = Number(inv.total_amount || 0);
    const round2 = (n: number) => Math.round(n * 100) / 100;

    let newDiscount = oldDiscount;
    const discountChanged = discount !== undefined && discount !== null && discount !== '';
    if (discountChanged) {
      const v = Number(discount);
      if (!Number.isFinite(v) || v < 0) {
        res.status(400).json({ error: 'Discount must be zero or more.' });
        return;
      }
      if (String(discountType || 'AMOUNT').toUpperCase() === 'PERCENT') {
        if (v > 100) {
          res.status(400).json({ error: 'Discount percentage cannot exceed 100.' });
          return;
        }
        newDiscount = round2((subtotal * v) / 100);
      } else {
        newDiscount = round2(v);
      }
      if (newDiscount > subtotal) {
        res.status(400).json({ error: 'Discount cannot be more than the invoice subtotal.' });
        return;
      }
      if (String(reason || '').trim().length < 3) {
        res.status(400).json({ error: 'Please give a reason for changing the discount.' });
        return;
      }
    }

    // Keep the GST rate the invoice was issued with.
    const oldTaxable = subtotal - oldDiscount;
    const gstRate = oldTaxable > 0 ? Math.round(((Number(inv.gst_amount || 0) / oldTaxable) * 100) * 100) / 100 : 18;
    const newTaxable = Math.max(0, subtotal - newDiscount);
    const newGst = round2(newTaxable * (gstRate / 100));
    const newTotal = round2(newTaxable + newGst);
    const paid = Number(inv.paid_amount || 0);
    if (newTotal < paid) {
      res.status(400).json({ error: `The new total (${newTotal}) is below the amount already paid (${paid}).` });
      return;
    }

    const newDue = dueDate ? String(dueDate).slice(0, 10) : inv.due_date;
    const newNotes = notes !== undefined ? String(notes).slice(0, 2000) : inv.notes;
    const newStatus = paid > 0 && paid >= newTotal ? 'PAID' : inv.status;
    db.prepare(
      'UPDATE invoices SET discount = ?, gst_amount = ?, total_amount = ?, due_date = ?, notes = ?, status = ?, updated_at = ? WHERE id = ?'
    ).run(newDiscount, newGst, newTotal, newDue, newNotes, newStatus, new Date().toISOString(), inv.id);

    const changes: string[] = [];
    if (discountChanged) {
      changes.push(`discount ${inv.currency} ${oldDiscount} -> ${newDiscount} (total ${oldTotal} -> ${newTotal})`);
      changes.push(`reason: ${String(reason).trim()}`);
    }
    if (newDue !== inv.due_date) changes.push(`due date ${inv.due_date} -> ${newDue}`);
    if (newNotes !== inv.notes) changes.push('notes edited');
    if (changes.length === 0) {
      res.json({ invoice: db.prepare('SELECT * FROM invoices WHERE id = ?').get(inv.id), unchanged: true });
      return;
    }

    writeAuditLog({
      actorUserId: req.authUser!.id,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: discountChanged ? 'EDIT_INVOICE_DISCOUNT' : 'EDIT_INVOICE',
      module: 'Invoices',
      details: `${inv.invoice_number}: ${changes.join('; ')}`,
      ipAddress: req.ip || '',
    });
    createAdminNotification({
      eventType: 'INVOICE_EDITED',
      title: `Invoice Edited — ${inv.invoice_number}`,
      message: `${req.authUser!.email} changed ${inv.invoice_number}: ${changes.join('; ')}`,
      clientId: inv.client_id,
      clientName: inv.company_name,
      relatedRecordType: 'invoice',
      relatedRecordId: inv.id,
    });

    res.json({ invoice: db.prepare('SELECT * FROM invoices WHERE id = ?').get(inv.id) });
  });

  app.post('/api/admin/invoices/:id/remind', requireStaff('invoices:write'), async (req: AuthenticatedRequest, res: Response) => {
    const inv = db.prepare('SELECT * FROM invoices WHERE id = ?').get(req.params.id) as any;
    if (!inv) {
      res.status(404).json({ error: 'Invoice not found.' });
      return;
    }
    const balance = Math.max(0, Number(inv.total_amount) - Number(inv.paid_amount || 0));
    const result = await sendTemplatedEmail({
      eventCode: 'INVOICE_REMINDER',
      recipient: inv.client_email,
      variables: {
        client_name: inv.client_name,
        invoice_number: inv.invoice_number,
        total_amount: `${inv.currency} ${balance.toLocaleString()}`,
        due_date: inv.due_date,
        reminder_label: 'Manual Reminder',
        payment_url: `${getBaseUrl(req)}/client/dashboard`,
      },
      relatedClientId: inv.client_id,
      relatedInvoiceId: inv.id,
    });
    res.json({ ok: true, emailResult: result });
  });

  app.post('/api/admin/invoices/run-reminders', requireStaff('invoices:write'), async (req: AuthenticatedRequest, res: Response) => {
    const outcome = await processInvoiceReminders(getBaseUrl(req));
    res.json(outcome);
  });

  // --- ORDERS MANAGEMENT ---
  app.get('/api/admin/orders', requireStaff('orders:read'), (_req: AuthenticatedRequest, res: Response) => {
    const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
    res.json({ orders });
  });

  app.patch('/api/admin/orders/:id', requireStaff('orders:write'), async (req: AuthenticatedRequest, res: Response) => {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id) as any;
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const { orderStatus, notes } = req.body ?? {};
    if (!orderStatus && notes === undefined) {
      res.status(400).json({ error: 'orderStatus or notes is required.' });
      return;
    }

    const nextStatus = orderStatus ? String(orderStatus) : order.order_status;
    const nextNotes = notes !== undefined ? String(notes) : String(order.notes || '');

    db.prepare('UPDATE orders SET order_status = ?, notes = ? WHERE id = ?').run(nextStatus, nextNotes, order.id);

    const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(order.client_id) as DbClient | undefined;
    const services = JSON.parse(order.services_json || '[]');
    const products = JSON.parse(order.products_json || '[]');
    const serviceSummary = [...services, ...products].map((x: any) => `${x.name} (x${x.quantity})`).join(', ') || 'Consulting Mandate';

    if (nextStatus === 'ACTIVE' && order.order_status !== 'ACTIVE' && client) {
      await sendTemplatedEmail({
        eventCode: 'SERVICE_ACTIVATED',
        recipient: client.email,
        variables: {
          client_name: client.contact_name,
          order_number: order.order_number,
          service_details: serviceSummary,
          portal_url: `${getBaseUrl(req)}/client/dashboard`,
        },
        relatedClientId: client.id,
        relatedOrderId: order.id,
      });

      createAdminNotification({
        eventType: 'SERVICE_ACTIVATED',
        title: `Service Activated — ${order.order_number}`,
        message: `${client.company_name} order ${order.order_number} marked ACTIVE.`,
        clientId: client.id,
        clientName: client.company_name,
        relatedRecordType: 'order',
        relatedRecordId: order.id,
      });
    }

    writeAuditLog({
      actorUserId: req.authUser!.id,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'UPDATE_ORDER_STATUS',
      module: 'Orders',
      details: `Order ${order.order_number} set to ${orderStatus}`,
      ipAddress: req.ip || '',
    });

    res.json({ order: db.prepare('SELECT * FROM orders WHERE id = ?').get(order.id) });
  });

  app.post('/api/admin/orders/:id/resend-email', requireStaff('orders:write'), async (req: AuthenticatedRequest, res: Response) => {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id) as any;
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(order.client_id) as unknown as DbClient | undefined;
    if (!client) {
      res.status(404).json({ error: 'Client record not found for order.' });
      return;
    }
    const services = JSON.parse(order.services_json || '[]');
    const products = JSON.parse(order.products_json || '[]');
    const result = await sendTemplatedEmail({
      eventCode: 'ORDER_CONFIRMED',
      recipient: client.email,
      variables: {
        client_name: client.contact_name,
        order_number: order.order_number,
        items_summary: [...services, ...products].map((x: any) => `${x.name} (x${x.quantity})`).join(', '),
        amount: `${order.currency} ${Number(order.total_amount).toLocaleString()}`,
        payment_status: order.payment_status,
        portal_url: `${getBaseUrl(req)}/client/dashboard`,
      },
      relatedClientId: client.id,
      relatedOrderId: order.id,
    });
    res.json({ ok: true, result });
  });

  // --- PAYMENTS, RECONCILIATION & REFUNDS ---
  app.get('/api/admin/payments', requireStaff('payments:read'), (_req: AuthenticatedRequest, res: Response) => {
    const rows = db
      .prepare(`
        SELECT p.*, c.company_name, i.invoice_number, i.status as invoice_status, i.total_amount as invoice_total,
               o.order_number
        FROM payments p
        LEFT JOIN clients c ON c.id = p.client_id
        LEFT JOIN invoices i ON i.id = p.invoice_id
        LEFT JOIN orders o ON o.id = p.order_id
        ORDER BY p.created_at DESC
      `)
      .all() as any[];

    const payments = rows.map((p) => {
      let reconciliation_status = 'PENDING';
      if (p.status === 'CAPTURED') {
        reconciliation_status =
          p.invoice_status === 'PAID' || p.invoice_status === 'PARTIALLY_PAID' ? 'MATCHED' : 'REQUIRES_REVIEW';
      } else if (p.status === 'REFUNDED' || p.status === 'PARTIALLY_REFUNDED') {
        reconciliation_status = 'REFUNDED';
      } else if (p.status === 'FAILED') {
        reconciliation_status = 'FAILED';
      }
      return {
        ...p,
        reconciliation_status,
      };
    });

    res.json({ payments });
  });

  app.post('/api/admin/payments/:id/refund', requireStaff('refunds:write'), async (req: AuthenticatedRequest, res: Response) => {
    const payment = db.prepare('SELECT * FROM payments WHERE id = ?').get(req.params.id) as any;
    if (!payment || payment.status !== 'CAPTURED') {
      res.status(400).json({ error: 'Only CAPTURED payments can be refunded.' });
      return;
    }

    const rzpConn = createRazorpayInstance();
    let refundId = generateId('rfnd');
    const refundAmountMinor = Math.round(Number(req.body?.amount || payment.amount) * 100);

    if (rzpConn && payment.razorpay_payment_id && payment.razorpay_payment_id.startsWith('pay_')) {
      try {
        const rzpRefund = await rzpConn.client.payments.refund(payment.razorpay_payment_id, {
          amount: refundAmountMinor,
        });
        if (rzpRefund?.id) refundId = rzpRefund.id;
      } catch (err: any) {
        console.warn('[Razorpay refund fallback notice]:', err?.error?.description || err?.message);
      }
    }

    await processRefundUpdate({
      razorpayPaymentId: payment.razorpay_payment_id,
      refundId,
      refundAmountMinor,
      baseUrl: getBaseUrl(req),
    });

    writeAuditLog({
      actorUserId: req.authUser!.id,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'PROCESS_REFUND',
      module: 'Payments',
      details: `Refund ${refundId} processed for payment ${payment.razorpay_payment_id}`,
      ipAddress: req.ip || '',
    });

    res.json({ ok: true, refundId, payment: db.prepare('SELECT * FROM payments WHERE id = ?').get(payment.id) });
  });

  // --- LEADS & SUPPORT ---
  app.get('/api/admin/leads', requireStaff('crm:read'), (_req: AuthenticatedRequest, res: Response) => {
    res.json({ leads: db.prepare('SELECT * FROM leads ORDER BY created_at DESC').all() });
  });

  app.get('/api/admin/support', requireStaff('clients:read'), (_req: AuthenticatedRequest, res: Response) => {
    res.json({ supportRequests: db.prepare('SELECT * FROM support_requests ORDER BY created_at DESC').all() });
  });

  app.patch('/api/admin/support/:id', requireStaff('clients:write'), (req: AuthenticatedRequest, res: Response) => {
    const { status, adminReply } = req.body ?? {};
    db.prepare('UPDATE support_requests SET status = ?, admin_reply = ?, updated_at = ? WHERE id = ?').run(
      String(status || 'RESOLVED'),
      String(adminReply || ''),
      new Date().toISOString(),
      req.params.id
    );
    res.json({ supportRequest: db.prepare('SELECT * FROM support_requests WHERE id = ?').get(req.params.id) });
  });

  // --- NOTIFICATIONS CENTER ---
  app.get('/api/admin/notifications', requireStaff('notifications:read'), (_req: AuthenticatedRequest, res: Response) => {
    const notifications = db.prepare('SELECT * FROM notifications ORDER BY created_at DESC LIMIT 100').all();
    res.json({ notifications });
  });

  app.patch('/api/admin/notifications/:id/read', requireStaff('notifications:read'), (req: AuthenticatedRequest, res: Response) => {
    db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ?').run(req.params.id);
    res.json({ ok: true });
  });

  app.post('/api/admin/notifications/read-all', requireStaff('notifications:read'), (_req: AuthenticatedRequest, res: Response) => {
    db.prepare('UPDATE notifications SET is_read = 1').run();
    res.json({ ok: true });
  });

  // --- EMAIL TEMPLATES & LOGS ---
  app.get('/api/admin/email-templates', requireStaff('clients:read'), (_req: AuthenticatedRequest, res: Response) => {
    res.json({ templates: db.prepare('SELECT * FROM email_templates ORDER BY code ASC').all() });
  });

  app.patch('/api/admin/email-templates/:id', requireStaff('settings:email'), (req: AuthenticatedRequest, res: Response) => {
    const { subject, bodyHtml, isActive } = req.body ?? {};
    const target = db.prepare('SELECT * FROM email_templates WHERE id = ?').get(req.params.id) as any;
    if (!target) {
      res.status(404).json({ error: 'Template not found.' });
      return;
    }
    db.prepare('UPDATE email_templates SET subject = ?, body_html = ?, is_active = ?, updated_at = ? WHERE id = ?').run(
      String(subject ?? target.subject),
      String(bodyHtml ?? target.body_html),
      isActive !== undefined ? (isActive ? 1 : 0) : target.is_active,
      new Date().toISOString(),
      target.id
    );
    res.json({ template: db.prepare('SELECT * FROM email_templates WHERE id = ?').get(target.id) });
  });

  // =========================================================
  // TEAM MAIL: staff write and send emails to clients from the admin panel.
  // Replies go to the sender's own mailbox (Reply-To).
  // =========================================================
  app.get('/api/admin/email/contacts', requireStaff('clients:read'), (_req: AuthenticatedRequest, res: Response) => {
    const clients = db
      .prepare("SELECT id, company_name, contact_name, email FROM clients WHERE email IS NOT NULL AND email != '' ORDER BY company_name")
      .all();
    const team = db
      .prepare("SELECT name, email, role FROM users WHERE role != 'CLIENT' AND status = 'ACTIVE' ORDER BY name")
      .all();
    res.json({ clients, team });
  });

  app.post('/api/admin/email/send', requireStaff('clients:write'), rateLimitAuth(30, 60_000), async (req: AuthenticatedRequest, res: Response) => {
    const b = req.body ?? {};
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const to = String(b.to || '').split(/[,;]\s*/).map((e: string) => e.trim()).filter(Boolean);
    const cc = String(b.cc || '').split(/[,;]\s*/).map((e: string) => e.trim()).filter(Boolean);
    const subject = String(b.subject || '').trim().slice(0, 200);
    const message = String(b.body || '').trim().slice(0, 20000);
    if (to.length === 0 || to.length > 10 || !to.every((e: string) => emailRe.test(e)) || !cc.every((e: string) => emailRe.test(e))) {
      res.status(400).json({ error: 'Enter between 1 and 10 valid recipient email addresses.' });
      return;
    }
    if (!subject || !message) {
      res.status(400).json({ error: 'A subject and a message are required.' });
      return;
    }

    const user = req.authUser!;
    const bodyHtml = message
      .split(/\n{2,}/)
      .map((para: string) => `<p style="margin:0 0 12px">${escapeEmailHtml(para).replace(/\n/g, '<br/>')}</p>`)
      .join('');
    const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.55;color:#111">${bodyHtml}
      <p style="margin:18px 0 0;color:#444">--<br/><strong>${escapeEmailHtml(user.name)}</strong><br/>Atlas Consultants<br/>+91 63622 43524</p></div>`;

    const results = [];
    for (const recipient of to) {
      const client = db.prepare('SELECT id FROM clients WHERE lower(email) = lower(?)').get(recipient) as { id: string } | undefined;
      results.push(
        await sendHtmlEmail({
          eventCode: 'STAFF_EMAIL',
          recipient,
          cc: cc.join(', '),
          subject,
          html,
          replyTo: user.email,
          fromName: user.name,
          sentBy: user.email,
          relatedClientId: client?.id || null,
        })
      );
    }
    writeAuditLog({
      actorUserId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: 'SEND_EMAIL',
      module: 'Email',
      details: `To ${to.join(', ')}${cc.length ? ` (cc ${cc.join(', ')})` : ''}: "${subject}"`,
      ipAddress: req.ip || '',
    });
    const sandbox = results.some((r) => r.status === 'SANDBOX');
    const failed = results.filter((r) => r.status === 'FAILED');
    res.json({ results, sandbox, failed: failed.length });
  });

  app.get('/api/admin/email-logs', requireStaff('clients:read'), (_req: AuthenticatedRequest, res: Response) => {
    res.json({ logs: db.prepare('SELECT * FROM email_logs ORDER BY created_at DESC LIMIT 150').all() });
  });

  app.post('/api/admin/email-logs/:id/retry', requireStaff('clients:write'), async (req: AuthenticatedRequest, res: Response) => {
    const result = await retryEmailLog(req.params.id);
    res.json(result);
  });

  // --- SETTINGS (RAZORPAY ENV + REMINDERS + EMAIL CONFIG, NEVER RETURNING SECRETS) ---
  app.get('/api/admin/settings', requireStaff('dashboard:view'), (_req: AuthenticatedRequest, res: Response) => {
    const rzp = getRazorpayConfig();
    const emailCfg = getEmailConfig();
    const reminderRow = db.prepare("SELECT value_json FROM system_settings WHERE key = 'reminder_schedule'").get() as
      | { value_json: string }
      | undefined;
    const companyRow = db.prepare("SELECT value_json FROM system_settings WHERE key = 'company_profile'").get() as
      | { value_json: string }
      | undefined;

    res.json({
      razorpay: {
        mode: rzp.mode,
        keyId: rzp.keyId || '',
        isConfigured: rzp.isConfigured,
        webhookConfigured: Boolean(rzp.webhookSecret),
        keyTypeMismatch: rzp.keyTypeMismatch,
      },
      email: {
        provider: emailCfg.provider,
        smtpHost: emailCfg.smtpHost,
        smtpPort: emailCfg.smtpPort,
        smtpSecure: emailCfg.smtpSecure,
        smtpUser: emailCfg.smtpUser,
        smtpFrom: emailCfg.smtpFrom,
        supportEmail: emailCfg.supportEmail,
        smtpPassConfigured: Boolean(emailCfg.smtpPass),
      },
      reminders: reminderRow ? JSON.parse(reminderRow.value_json) : { enabled: true, offsetsDays: [7, 3, 0, -3, -7] },
      company: companyRow ? JSON.parse(companyRow.value_json) : {},
    });
  });

  app.patch('/api/admin/settings/razorpay', requireStaff('settings:razorpay'), (req: AuthenticatedRequest, res: Response) => {
    const { mode } = req.body ?? {};
    const safeMode = mode === 'live' ? 'live' : 'test';
    db.prepare('INSERT OR REPLACE INTO system_settings (key, value_json, updated_at) VALUES (?, ?, ?)').run(
      'razorpay_config',
      JSON.stringify({ mode: safeMode }),
      new Date().toISOString()
    );
    writeAuditLog({
      actorUserId: req.authUser!.id,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'UPDATE_RAZORPAY_MODE',
      module: 'Settings',
      details: `Switched Razorpay mode to ${safeMode.toUpperCase()}`,
      ipAddress: req.ip || '',
    });
    res.json({ ok: true, mode: safeMode, razorpay: getRazorpayConfig().keyId });
  });

  app.patch('/api/admin/settings/email', requireStaff('settings:email'), (req: AuthenticatedRequest, res: Response) => {
    const current = getEmailConfig();
    const { provider, smtpHost, smtpPort, smtpSecure, smtpUser, smtpPass, smtpFrom, supportEmail } = req.body ?? {};
    const updated = {
      provider: provider === 'smtp' ? 'smtp' : 'sandbox',
      smtpHost: String(smtpHost ?? current.smtpHost),
      smtpPort: Number(smtpPort ?? current.smtpPort),
      smtpSecure: Boolean(smtpSecure ?? current.smtpSecure),
      smtpUser: String(smtpUser ?? current.smtpUser),
      smtpPass: smtpPass ? String(smtpPass) : current.smtpPass || '',
      smtpFrom: String(smtpFrom ?? current.smtpFrom),
      supportEmail: String(supportEmail ?? current.supportEmail),
    };
    db.prepare('INSERT OR REPLACE INTO system_settings (key, value_json, updated_at) VALUES (?, ?, ?)').run(
      'email_config',
      JSON.stringify(updated),
      new Date().toISOString()
    );
    res.json({ ok: true });
  });

  app.patch('/api/admin/settings/reminders', requireStaff('settings:system'), (req: AuthenticatedRequest, res: Response) => {
    const { enabled, offsetsDays } = req.body ?? {};
    const cleanOffsets = Array.isArray(offsetsDays)
      ? offsetsDays.map((n) => Number(n)).filter((n) => Number.isFinite(n))
      : [7, 3, 0, -3, -7];
    db.prepare('INSERT OR REPLACE INTO system_settings (key, value_json, updated_at) VALUES (?, ?, ?)').run(
      'reminder_schedule',
      JSON.stringify({ enabled: Boolean(enabled), offsetsDays: cleanOffsets }),
      new Date().toISOString()
    );
    res.json({ ok: true });
  });

  app.get('/api/admin/audit-logs', requireStaff('audit:read'), (req: AuthenticatedRequest, res: Response) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 300, 1), 1000);
    const where: string[] = [];
    const args: any[] = [];
    if (typeof req.query.module === 'string' && req.query.module) {
      where.push('module = ?');
      args.push(req.query.module);
    }
    if (typeof req.query.actor === 'string' && req.query.actor) {
      where.push('actor_email = ?');
      args.push(req.query.actor);
    }
    if (typeof req.query.q === 'string' && req.query.q.trim()) {
      where.push('(action LIKE ? OR details LIKE ? OR actor_email LIKE ?)');
      const like = `%${req.query.q.trim()}%`;
      args.push(like, like, like);
    }
    const sql = `SELECT * FROM audit_logs ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC LIMIT ?`;
    res.json({ logs: db.prepare(sql).all(...args, limit) });
  });

  // =========================================================
  // COMPATIBILITY RAZORPAY CHECKOUT ENDPOINTS (Preserves Public Retainer Flow)
  // =========================================================
  app.post('/api/create-order', async (req: Request, res: Response) => {
    try {
      const rzpConn = createRazorpayInstance();
      if (!rzpConn) {
        res.status(401).json({ error: 'Razorpay credentials are not configured on the server.' });
        return;
      }

      const { amount, currency = 'INR', receipt, notes } = req.body ?? {};
      const amountInPaise = Math.round(Number(amount));
      if (!Number.isFinite(amountInPaise) || amountInPaise < 100) {
        res.status(400).json({ error: 'Invalid order amount. Minimum amount is 100 paise (1.00 INR).' });
        return;
      }

      const normalizedCurrency = String(currency || 'INR').trim().toUpperCase();
      if (!/^[A-Z]{3}$/.test(normalizedCurrency)) {
        res.status(400).json({ error: 'Invalid currency code. Expected a 3-letter ISO currency code (e.g., INR).' });
        return;
      }

      const safeReceipt = String(receipt || `ATL-RCPT-${Date.now()}`).slice(0, 40);
      const order = await rzpConn.client.orders.create({
        amount: amountInPaise,
        currency: normalizedCurrency,
        receipt: safeReceipt,
        notes: notes && typeof notes === 'object' ? notes : undefined,
      });

      res.status(200).json({
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
        environment: rzpConn.config.mode,
      });
    } catch (err: any) {
      const statusCode = err?.statusCode || err?.response?.status;
      const errorDescription =
        err?.error?.description || err?.response?.data?.error?.description || err?.message || 'Failed to create Razorpay order';
      if (statusCode === 401) {
        res.status(401).json({ error: `Razorpay authentication failed: ${errorDescription}` });
        return;
      }
      res.status(500).json({ error: errorDescription });
    }
  });

  app.post('/api/verify-payment', (req: Request, res: Response) => {
    try {
      const rzpConfig = getRazorpayConfig();
      if (!rzpConfig.keySecret) {
        res.status(401).json({ verified: false, error: 'Razorpay key secret is not configured on the server.' });
        return;
      }

      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body ?? {};
      if (
        !razorpay_order_id ||
        !razorpay_payment_id ||
        !razorpay_signature ||
        typeof razorpay_order_id !== 'string' ||
        typeof razorpay_payment_id !== 'string' ||
        typeof razorpay_signature !== 'string'
      ) {
        res.status(400).json({
          verified: false,
          error: 'Missing required fields: razorpay_order_id, razorpay_payment_id, and razorpay_signature are required.',
        });
        return;
      }

      if (!verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature, rzpConfig.keySecret)) {
        res.status(400).json({
          verified: false,
          error: 'Payment signature mismatch. Payment has NOT been marked as paid.',
        });
        return;
      }

      res.status(200).json({
        verified: true,
        order_id: razorpay_order_id,
        payment_id: razorpay_payment_id,
        message: 'Payment signature verified successfully.',
      });
    } catch (err: any) {
      res.status(500).json({ verified: false, error: 'Internal error while verifying payment signature.' });
    }
  });
}
