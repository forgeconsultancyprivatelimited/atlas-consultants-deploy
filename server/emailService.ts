import nodemailer from 'nodemailer';
import { db, generateId } from './db.js';
import { createAdminNotification } from './security.js';

interface EmailTemplateRow {
  id: string;
  code: string;
  name: string;
  subject: string;
  body_html: string;
  variables_hint: string;
  is_active: number;
  updated_at: string;
}

interface EmailConfig {
  provider: 'smtp' | 'sandbox';
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  smtpPass?: string;
  smtpFrom: string;
  supportEmail: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function interpolate(template: string, variables: Record<string, string | number>, htmlEscapeValues: boolean): string {
  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_match, key: string) => {
    const raw = variables[key] !== undefined && variables[key] !== null ? String(variables[key]) : '';
    return htmlEscapeValues ? escapeHtml(raw) : raw;
  });
}

export function getEmailConfig(): EmailConfig {
  const row = db.prepare("SELECT value_json FROM system_settings WHERE key = 'email_config'").get() as
    | { value_json: string }
    | undefined;

  const stored = row ? (JSON.parse(row.value_json) as Partial<EmailConfig>) : {};
  return {
    provider: (stored.provider || (process.env.SMTP_HOST ? 'smtp' : 'sandbox')) as 'smtp' | 'sandbox',
    smtpHost: stored.smtpHost || process.env.SMTP_HOST || '',
    smtpPort: Number(stored.smtpPort || process.env.SMTP_PORT || 587),
    smtpSecure: Boolean(stored.smtpSecure),
    smtpUser: stored.smtpUser || process.env.SMTP_USER || '',
    smtpPass: stored.smtpPass || process.env.SMTP_PASS || '',
    smtpFrom: stored.smtpFrom || process.env.SMTP_FROM || 'Atlas Consultants <notifications@atlasconsultant.in>',
    supportEmail: stored.supportEmail || 'support@atlasconsultant.in',
  };
}

interface DeliveryOptions {
  replyTo?: string;
  fromName?: string;
  cc?: string;
}

async function deliverEmailTransport(
  to: string,
  subject: string,
  html: string,
  opts: DeliveryOptions = {}
): Promise<{ ok: boolean; error?: string; sandbox?: boolean }> {
  const cfg = getEmailConfig();

  if (cfg.provider !== 'smtp' || !cfg.smtpHost || !cfg.smtpUser || !cfg.smtpPass) {
    // Sandbox / Internal Mailer mode when external SMTP credentials are not supplied
    return { ok: true, sandbox: true };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: cfg.smtpHost,
      port: cfg.smtpPort,
      secure: cfg.smtpSecure,
      auth: {
        user: cfg.smtpUser,
        pass: cfg.smtpPass,
      },
    });
    // "Sarvesh Jeevan via Atlas Consultants" <notifications@...> with replies going to the sender's own mailbox
    const addressMatch = /<([^>]+)>/.exec(cfg.smtpFrom);
    const fromAddress = addressMatch ? addressMatch[1] : cfg.smtpFrom;
    const from = opts.fromName ? `"${opts.fromName.replace(/"/g, '')} via Atlas Consultants" <${fromAddress}>` : cfg.smtpFrom;
    await transporter.sendMail({
      from,
      to,
      cc: opts.cc || undefined,
      replyTo: opts.replyTo || undefined,
      subject,
      html,
    });
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'SMTP transport error' };
  }
}

function ensureEmailLogColumns(): void {
  const cols = db.prepare('PRAGMA table_info(email_logs)').all() as Array<{ name: string }>;
  if (!cols.some((c) => c.name === 'sent_by')) db.exec("ALTER TABLE email_logs ADD COLUMN sent_by TEXT DEFAULT ''");
}

/** Sends any HTML email (staff-composed mail, booking confirmations, reminders) and records it in the email log. */
export async function sendHtmlEmail(params: {
  eventCode: string;
  recipient: string;
  cc?: string;
  subject: string;
  html: string;
  replyTo?: string;
  fromName?: string;
  sentBy?: string;
  relatedClientId?: string | null;
}): Promise<{ id: string; status: string; error?: string }> {
  ensureEmailLogColumns();
  const logId = generateId('eml');
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO email_logs (id, recipient, event_type, subject, body_preview, status, retry_count, related_client_id, created_at, sent_by)
    VALUES (?, ?, ?, ?, ?, 'QUEUED', 0, ?, ?, ?)
  `).run(logId, params.recipient, params.eventCode, params.subject, params.html, params.relatedClientId || null, now, params.sentBy || '');

  const opts: DeliveryOptions = { replyTo: params.replyTo, fromName: params.fromName, cc: params.cc };
  let result = await deliverEmailTransport(params.recipient, params.subject, params.html, opts);
  if (!result.ok) result = await deliverEmailTransport(params.recipient, params.subject, params.html, opts);

  if (result.ok) {
    const status = result.sandbox ? 'SANDBOX' : 'SENT';
    db.prepare('UPDATE email_logs SET status = ?, sent_at = ?, error = ? WHERE id = ?').run(
      status,
      now,
      result.sandbox ? 'SMTP is not configured, so this email was recorded but not delivered.' : '',
      logId
    );
    return { id: logId, status };
  }
  db.prepare("UPDATE email_logs SET status = 'FAILED', error = ?, retry_count = 2 WHERE id = ?").run(result.error || 'Delivery failed', logId);
  return { id: logId, status: 'FAILED', error: result.error };
}

export function escapeEmailHtml(value: string): string {
  return escapeHtml(value);
}

export async function sendTemplatedEmail(params: {
  eventCode: string;
  recipient: string;
  variables: Record<string, string | number>;
  relatedClientId?: string | null;
  relatedInvoiceId?: string | null;
  relatedQuoteId?: string | null;
  relatedOrderId?: string | null;
}): Promise<{ id: string; status: string; error?: string }> {
  const tpl = db.prepare('SELECT * FROM email_templates WHERE code = ?').get(params.eventCode) as
    | EmailTemplateRow
    | undefined;

  const logId = generateId('eml');
  const now = new Date().toISOString();

  if (!tpl || !tpl.is_active) {
    const subject = `Atlas Consultants Notification: ${params.eventCode}`;
    const body = `<p>Event ${escapeHtml(params.eventCode)}</p>`;
    db.prepare(`
      INSERT INTO email_logs (
        id, recipient, event_type, subject, body_preview, status, error,
        retry_count, related_client_id, related_invoice_id, related_quote_id, related_order_id, created_at
      ) VALUES (?, ?, ?, ?, ?, 'FAILED', ?, 0, ?, ?, ?, ?, ?)
    `).run(
      logId,
      params.recipient,
      params.eventCode,
      subject,
      body,
      tpl ? 'Template is disabled' : 'Template not found',
      params.relatedClientId || null,
      params.relatedInvoiceId || null,
      params.relatedQuoteId || null,
      params.relatedOrderId || null,
      now
    );
    return { id: logId, status: 'FAILED', error: 'Template disabled or missing' };
  }

  const rawVars = params.variables || {};
  const vars: Record<string, string | number> = {
    support_email: getEmailConfig().supportEmail,
    gst: rawVars.gst ?? rawVars.gst_amount ?? '',
    total: rawVars.total ?? rawVars.total_amount ?? rawVars.amount ?? '',
    order_id: rawVars.order_id ?? rawVars.order_number ?? '',
    invoice_url: rawVars.invoice_url ?? rawVars.payment_url ?? rawVars.receipt_url ?? rawVars.portal_url ?? '',
    ...rawVars,
  };

  const renderedSubject = interpolate(tpl.subject, vars, false);
  const renderedHtml = interpolate(tpl.body_html, vars, true);

  db.prepare(`
    INSERT INTO email_logs (
      id, recipient, event_type, subject, body_preview, status,
      retry_count, related_client_id, related_invoice_id, related_quote_id, related_order_id, created_at
    ) VALUES (?, ?, ?, ?, ?, 'QUEUED', 0, ?, ?, ?, ?, ?)
  `).run(
    logId,
    params.recipient,
    params.eventCode,
    renderedSubject,
    renderedHtml,
    params.relatedClientId || null,
    params.relatedInvoiceId || null,
    params.relatedQuoteId || null,
    params.relatedOrderId || null,
    now
  );

  const delivery = await deliverEmailTransport(params.recipient, renderedSubject, renderedHtml);

  if (delivery.ok) {
    db.prepare("UPDATE email_logs SET status = 'SENT', sent_at = ?, error = '' WHERE id = ?").run(
      new Date().toISOString(),
      logId
    );
    return { id: logId, status: 'SENT' };
  }

  db.prepare("UPDATE email_logs SET status = 'RETRYING', error = ?, retry_count = 1 WHERE id = ?").run(
    delivery.error || 'Delivery error',
    logId
  );

  // Automatic single retry after short backoff
  const retryResult = await deliverEmailTransport(params.recipient, renderedSubject, renderedHtml);
  if (retryResult.ok) {
    db.prepare("UPDATE email_logs SET status = 'SENT', sent_at = ?, error = '' WHERE id = ?").run(
      new Date().toISOString(),
      logId
    );
    return { id: logId, status: 'SENT' };
  }

  db.prepare("UPDATE email_logs SET status = 'FAILED', error = ?, retry_count = 2 WHERE id = ?").run(
    retryResult.error || delivery.error || 'Delivery failed after retry',
    logId
  );

  createAdminNotification({
    eventType: 'EMAIL_DELIVERY_FAILURE',
    title: `Email Delivery Failed (${params.eventCode})`,
    message: `Failed to deliver "${renderedSubject}" to ${params.recipient}: ${retryResult.error || 'Unknown error'}`,
    clientId: params.relatedClientId || null,
    relatedRecordType: 'email',
    relatedRecordId: logId,
  });

  return { id: logId, status: 'FAILED', error: retryResult.error };
}

export async function retryEmailLog(emailLogId: string): Promise<{ ok: boolean; status: string; error?: string }> {
  const log = db.prepare('SELECT * FROM email_logs WHERE id = ?').get(emailLogId) as
    | { id: string; recipient: string; subject: string; body_preview: string; retry_count: number }
    | undefined;

  if (!log) return { ok: false, status: 'NOT_FOUND', error: 'Email log not found' };

  const delivery = await deliverEmailTransport(log.recipient, log.subject, log.body_preview);
  if (delivery.ok) {
    db.prepare("UPDATE email_logs SET status = 'SENT', sent_at = ?, error = '', retry_count = ? WHERE id = ?").run(
      new Date().toISOString(),
      log.retry_count + 1,
      log.id
    );
    return { ok: true, status: 'SENT' };
  }

  db.prepare("UPDATE email_logs SET status = 'FAILED', error = ?, retry_count = ? WHERE id = ?").run(
    delivery.error || 'Retry failed',
    log.retry_count + 1,
    log.id
  );
  return { ok: false, status: 'FAILED', error: delivery.error };
}

export async function processInvoiceReminders(baseUrl: string): Promise<{ sent: number; checked: number }> {
  const scheduleRow = db.prepare("SELECT value_json FROM system_settings WHERE key = 'reminder_schedule'").get() as
    | { value_json: string }
    | undefined;
  const schedule = scheduleRow
    ? (JSON.parse(scheduleRow.value_json) as { enabled: boolean; offsetsDays: number[] })
    : { enabled: true, offsetsDays: [7, 3, 0, -3, -7] };

  if (!schedule.enabled) return { sent: 0, checked: 0 };

  const unpaidInvoices = db
    .prepare(
      "SELECT * FROM invoices WHERE status IN ('SENT', 'PENDING', 'PARTIALLY_PAID', 'OVERDUE')"
    )
    .all() as Array<{
    id: string;
    client_id: string;
    invoice_number: string;
    client_name: string;
    client_email: string;
    total_amount: number;
    paid_amount: number;
    currency: string;
    due_date: string;
  }>;

  let sent = 0;
  const todayMs = new Date(new Date().toISOString().slice(0, 10)).getTime();

  for (const inv of unpaidInvoices) {
    const dueMs = new Date(inv.due_date.slice(0, 10)).getTime();
    if (!Number.isFinite(dueMs)) continue;
    const daysUntilDue = Math.round((dueMs - todayMs) / (24 * 60 * 60 * 1000));

    if (!schedule.offsetsDays.includes(daysUntilDue)) continue;

    const label =
      daysUntilDue > 0
        ? `${daysUntilDue} days before due date`
        : daysUntilDue === 0
        ? 'Due today'
        : `${Math.abs(daysUntilDue)} days overdue`;

    // Prevent spam: check if reminder for this invoice & label already sent
    const alreadySent = db
      .prepare(
        "SELECT id FROM email_logs WHERE related_invoice_id = ? AND event_type = 'INVOICE_REMINDER' AND subject LIKE ?"
      )
      .get(inv.id, `%${label}%`);
    if (alreadySent) continue;

    const balance = Math.max(0, inv.total_amount - (inv.paid_amount || 0));
    await sendTemplatedEmail({
      eventCode: 'INVOICE_REMINDER',
      recipient: inv.client_email,
      variables: {
        client_name: inv.client_name,
        invoice_number: inv.invoice_number,
        total_amount: `${inv.currency} ${balance.toLocaleString()}`,
        due_date: inv.due_date,
        reminder_label: label,
        payment_url: `${baseUrl}/client/dashboard`,
      },
      relatedClientId: inv.client_id,
      relatedInvoiceId: inv.id,
    });
    sent += 1;
  }

  return { sent, checked: unpaidInvoices.length };
}
