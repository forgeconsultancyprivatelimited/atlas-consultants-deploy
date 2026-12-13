import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export type StaffRole =
  | 'SUPER_ADMIN'
  | 'MANAGING_DIRECTOR'
  | 'CEO'
  | 'CFO'
  | 'CTO'
  | 'CHRO'
  | 'MARKETING_CLIENT'
  | 'ADMIN';

export type UserRole = StaffRole | 'CLIENT';

export const STAFF_ROLES: StaffRole[] = [
  'SUPER_ADMIN',
  'MANAGING_DIRECTOR',
  'CEO',
  'CFO',
  'CTO',
  'CHRO',
  'MARKETING_CLIENT',
  'ADMIN',
];

export interface DbUser {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  status: 'ACTIVE' | 'INACTIVE';
  must_reset_password: number;
  created_at: string;
  last_login: string | null;
}

export interface DbClient {
  id: string;
  user_id: string;
  client_code: string;
  company_name: string;
  contact_name: string;
  email: string;
  phone: string;
  gstin: string;
  billing_address: string;
  country: string;
  currency: string;
  service_category: string;
  assigned_team_member: string;
  notes: string;
  status: 'ACTIVE' | 'INACTIVE';
  created_at: string;
  updated_at: string;
}

const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'atlas.db');
export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.startsWith('scrypt$')) return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3) return false;
  const [, salt, originalHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

export function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
}

export function initializeDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'ACTIVE',
      must_reset_password INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      last_login TEXT
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      token_hash TEXT NOT NULL UNIQUE,
      user_id TEXT NOT NULL,
      role TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      revoked INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS clients (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE,
      client_code TEXT NOT NULL UNIQUE,
      company_name TEXT NOT NULL,
      contact_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      gstin TEXT NOT NULL DEFAULT '',
      billing_address TEXT NOT NULL DEFAULT '',
      country TEXT NOT NULL DEFAULT 'India',
      currency TEXT NOT NULL DEFAULT 'INR',
      service_category TEXT NOT NULL DEFAULT '',
      assigned_team_member TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'ACTIVE',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      code TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Digital Products',
      image TEXT NOT NULL DEFAULT '',
      price REAL NOT NULL DEFAULT 0,
      gst_percent REAL NOT NULL DEFAULT 18,
      discount REAL NOT NULL DEFAULT 0,
      final_price REAL NOT NULL DEFAULT 0,
      stock INTEGER NOT NULL DEFAULT 999,
      status TEXT NOT NULL DEFAULT 'ACTIVE',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS services (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      code TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Strategy & Growth',
      service_type TEXT NOT NULL DEFAULT 'Consulting',
      pricing_type TEXT NOT NULL DEFAULT 'One-time',
      base_price REAL NOT NULL DEFAULT 0,
      gst_percent REAL NOT NULL DEFAULT 18,
      discount REAL NOT NULL DEFAULT 0,
      final_price REAL NOT NULL DEFAULT 0,
      duration_billing_cycle TEXT NOT NULL DEFAULT 'One-time',
      status TEXT NOT NULL DEFAULT 'ACTIVE',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE COLLATE NOCASE,
      discount_type TEXT NOT NULL DEFAULT 'PERCENT',
      discount_value REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'ACTIVE',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS quotations (
      id TEXT PRIMARY KEY,
      quote_number TEXT NOT NULL UNIQUE,
      client_id TEXT NOT NULL,
      client_name TEXT NOT NULL,
      company_name TEXT NOT NULL,
      client_email TEXT NOT NULL,
      items_json TEXT NOT NULL,
      subtotal REAL NOT NULL DEFAULT 0,
      discount REAL NOT NULL DEFAULT 0,
      gst_amount REAL NOT NULL DEFAULT 0,
      total_amount REAL NOT NULL DEFAULT 0,
      currency TEXT NOT NULL DEFAULT 'INR',
      terms TEXT NOT NULL DEFAULT '',
      validity_date TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'DRAFT',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS agreements (
      id TEXT PRIMARY KEY,
      client_id TEXT NOT NULL,
      title TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'MSA',
      reference_code TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL DEFAULT 'DRAFT',
      effective_date TEXT NOT NULL,
      expiry_date TEXT NOT NULL DEFAULT '',
      summary TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      project_code TEXT NOT NULL UNIQUE,
      client_id TEXT NOT NULL,
      client_name TEXT NOT NULL,
      project_name TEXT NOT NULL,
      service_category TEXT NOT NULL DEFAULT '',
      contract_value REAL NOT NULL DEFAULT 0,
      currency TEXT NOT NULL DEFAULT 'INR',
      start_date TEXT NOT NULL,
      expected_completion_date TEXT NOT NULL,
      project_manager TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'In Progress',
      progress_percentage INTEGER NOT NULL DEFAULT 0,
      deliverables_json TEXT NOT NULL DEFAULT '[]',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_number TEXT NOT NULL UNIQUE,
      client_id TEXT NOT NULL,
      client_name TEXT NOT NULL,
      products_json TEXT NOT NULL DEFAULT '[]',
      services_json TEXT NOT NULL DEFAULT '[]',
      subtotal REAL NOT NULL DEFAULT 0,
      discount REAL NOT NULL DEFAULT 0,
      gst_amount REAL NOT NULL DEFAULT 0,
      total_amount REAL NOT NULL DEFAULT 0,
      currency TEXT NOT NULL DEFAULT 'INR',
      billing_info_json TEXT NOT NULL DEFAULT '{}',
      payment_status TEXT NOT NULL DEFAULT 'PENDING',
      order_status TEXT NOT NULL DEFAULT 'PENDING',
      razorpay_order_id TEXT,
      razorpay_payment_id TEXT,
      payment_method TEXT DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      paid_at TEXT,
      FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS invoices (
      id TEXT PRIMARY KEY,
      client_id TEXT NOT NULL,
      order_id TEXT,
      quotation_id TEXT,
      invoice_number TEXT NOT NULL UNIQUE,
      client_name TEXT NOT NULL,
      company_name TEXT NOT NULL DEFAULT '',
      client_email TEXT NOT NULL DEFAULT '',
      client_address TEXT NOT NULL DEFAULT '',
      gstin TEXT NOT NULL DEFAULT '',
      items_json TEXT NOT NULL DEFAULT '[]',
      subtotal REAL NOT NULL DEFAULT 0,
      discount REAL NOT NULL DEFAULT 0,
      gst_amount REAL NOT NULL DEFAULT 0,
      total_amount REAL NOT NULL DEFAULT 0,
      paid_amount REAL NOT NULL DEFAULT 0,
      currency TEXT NOT NULL DEFAULT 'INR',
      status TEXT NOT NULL DEFAULT 'DRAFT',
      due_date TEXT NOT NULL,
      razorpay_order_id TEXT,
      razorpay_payment_id TEXT,
      paid_at TEXT,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      client_id TEXT NOT NULL,
      invoice_id TEXT NOT NULL,
      order_id TEXT,
      razorpay_order_id TEXT NOT NULL DEFAULT '',
      razorpay_payment_id TEXT NOT NULL DEFAULT '',
      amount REAL NOT NULL DEFAULT 0,
      currency TEXT NOT NULL DEFAULT 'INR',
      status TEXT NOT NULL DEFAULT 'CREATED',
      payment_method TEXT NOT NULL DEFAULT '',
      refund_reference TEXT DEFAULT '',
      refund_amount REAL NOT NULL DEFAULT 0,
      failure_reason TEXT DEFAULT '',
      paid_at TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE,
      FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS webhook_events (
      id TEXT PRIMARY KEY,
      event_id TEXT NOT NULL UNIQUE,
      event_type TEXT NOT NULL,
      razorpay_order_id TEXT DEFAULT '',
      razorpay_payment_id TEXT DEFAULT '',
      payload_json TEXT NOT NULL,
      processed_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS email_templates (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      subject TEXT NOT NULL,
      body_html TEXT NOT NULL,
      variables_hint TEXT NOT NULL DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS email_logs (
      id TEXT PRIMARY KEY,
      recipient TEXT NOT NULL,
      event_type TEXT NOT NULL,
      subject TEXT NOT NULL,
      body_preview TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'QUEUED',
      sent_at TEXT,
      error TEXT DEFAULT '',
      retry_count INTEGER NOT NULL DEFAULT 0,
      related_client_id TEXT,
      related_invoice_id TEXT,
      related_quote_id TEXT,
      related_order_id TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      target_role TEXT NOT NULL DEFAULT 'ALL_STAFF',
      target_user_id TEXT,
      event_type TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      client_id TEXT,
      client_name TEXT DEFAULT '',
      related_record_type TEXT DEFAULT '',
      related_record_id TEXT DEFAULT '',
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS support_requests (
      id TEXT PRIMARY KEY,
      client_id TEXT NOT NULL,
      client_name TEXT NOT NULL,
      subject TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'General Advisory',
      priority TEXT NOT NULL DEFAULT 'Normal',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'OPEN',
      admin_reply TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_user_id TEXT,
      actor_email TEXT NOT NULL DEFAULT 'system',
      actor_role TEXT NOT NULL DEFAULT 'SYSTEM',
      action TEXT NOT NULL,
      module TEXT NOT NULL,
      details TEXT NOT NULL,
      ip_address TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS leads (
      id TEXT PRIMARY KEY,
      lead_code TEXT NOT NULL UNIQUE,
      company_name TEXT NOT NULL,
      contact_person TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT DEFAULT '',
      country TEXT DEFAULT 'India',
      industry TEXT DEFAULT '',
      interested_service TEXT DEFAULT '',
      estimated_deal_value REAL NOT NULL DEFAULT 0,
      currency TEXT NOT NULL DEFAULT 'INR',
      status TEXT NOT NULL DEFAULT 'New Lead',
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS system_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  try {
    db.exec("ALTER TABLE orders ADD COLUMN notes TEXT NOT NULL DEFAULT '';");
  } catch {
    // Column already exists
  }

  seedInternalStaffUsers();
  seedEmailTemplates();
  seedDefaultSettings();
}

function seedInternalStaffUsers(): void {
  // Passwords are never stored in source. In production they come from the
  // STAFF_SEED_PASSWORDS env var (JSON: {"email": "password", ...}), else ADMIN_SEED_PASSWORD,
  // else a random one-time password printed once to the server log.
  const staffAccounts: Array<{ name: string; email: string; role: StaffRole }> = [
    { name: 'Super Admin', email: 'admin@atlasconsultant.in', role: 'SUPER_ADMIN' },
    { name: 'Sarvesh Jeevan', email: 'sarvesh@atlasconsultant.in', role: 'MANAGING_DIRECTOR' },
    { name: 'Aman Rashid', email: 'amanrashid@atlasconsultant.in', role: 'CEO' },
    { name: 'Rohan MC', email: 'rohanmc@atlasconsultant.in', role: 'CTO' },
    { name: 'Ojaswi Gupta', email: 'ojaswi@atlasconsultant.in', role: 'MARKETING_CLIENT' },
    { name: 'Ashika GJ', email: 'ashika@atlasconsultant.in', role: 'CHRO' },
  ];

  const isProd = process.env.NODE_ENV === 'production';
  let passwordMap: Record<string, string> = {};
  try {
    passwordMap = JSON.parse(process.env.STAFF_SEED_PASSWORDS || '{}');
  } catch {
    console.error('[seed] STAFF_SEED_PASSWORDS is not valid JSON; ignoring it.');
  }
  const now = new Date().toISOString();
  const findStmt = db.prepare('SELECT id FROM users WHERE email = ?');
  const insertStmt = db.prepare(`
    INSERT INTO users (id, name, email, password_hash, role, status, must_reset_password, created_at)
    VALUES (?, ?, ?, ?, ?, 'ACTIVE', ?, ?)
  `);

  for (const acc of staffAccounts) {
    const existing = findStmt.get(acc.email);
    if (existing) continue;

    let initialPassword = passwordMap[acc.email] || process.env.ADMIN_SEED_PASSWORD || '';
    if (!initialPassword) {
      initialPassword = isProd ? crypto.randomBytes(9).toString('base64url') : 'Atlas@Dev2026';
      if (isProd) console.log(`[seed] One-time password for ${acc.email}: ${initialPassword}`);
    }
    insertStmt.run(
      generateId('usr'),
      acc.name,
      acc.email.toLowerCase(),
      hashPassword(initialPassword),
      acc.role,
      isProd ? 1 : 0, // production seeds must change the password at first login
      now
    );
  }
}

function seedEmailTemplates(): void {
  const templates = [
    {
      code: 'CLIENT_WELCOME',
      name: 'Client Onboarding Welcome',
      subject: 'Atlas Client Account Created — Welcome to Atlas Consultants',
      variables_hint: '{{client_name}}, {{company_name}}, {{user_id}}, {{login_url}}, {{temp_password}}, {{support_email}}',
      body_html: `<h2>Welcome to Atlas Consultants, {{client_name}}</h2>
<p>Your corporate client portal account for <strong>{{company_name}}</strong> has been provisioned.</p>
<ul>
  <li><strong>Client Portal URL:</strong> <a href="{{login_url}}">{{login_url}}</a></li>
  <li><strong>User ID / Email:</strong> {{user_id}}</li>
  <li><strong>Temporary Password:</strong> <code>{{temp_password}}</code></li>
</ul>
<p>Please sign in and update your password upon first login. Inside your portal you can browse consulting services, review quotations, approve agreements, settle invoices securely via Razorpay, and download official receipts.</p>
<p>Support: {{support_email}}</p>`,
    },
    {
      code: 'QUOTE_CREATED',
      name: 'Quotation Created',
      subject: 'Your Atlas Consultants Quotation ({{quote_number}})',
      variables_hint: '{{client_name}}, {{quote_number}}, {{items_summary}}, {{subtotal}}, {{gst_amount}}, {{total_amount}}, {{validity_date}}, {{portal_url}}',
      body_html: `<h2>Atlas Consultants — Formal Quotation {{quote_number}}</h2>
<p>Dear {{client_name}},</p>
<p>We have prepared your strategic engagement quotation:</p>
<p>{{items_summary}}</p>
<p><strong>Subtotal:</strong> {{subtotal}} | <strong>GST:</strong> {{gst_amount}} | <strong>Total:</strong> {{total_amount}}</p>
<p><strong>Valid Until:</strong> {{validity_date}}</p>
<p><a href="{{portal_url}}">Review & Accept Quotation in Client Portal</a></p>`,
    },
    {
      code: 'QUOTE_UPDATED',
      name: 'Quotation Updated',
      subject: 'Updated Quotation {{quote_number}} — Atlas Consultants',
      variables_hint: '{{client_name}}, {{quote_number}}, {{total_amount}}, {{validity_date}}, {{portal_url}}',
      body_html: `<h2>Quotation {{quote_number}} Has Been Updated</h2>
<p>Dear {{client_name}},</p>
<p>Your quotation has been revised. Updated commercial total: <strong>{{total_amount}}</strong> (Valid until {{validity_date}}).</p>
<p><a href="{{portal_url}}">View Updated Quotation</a></p>`,
    },
    {
      code: 'QUOTE_ACCEPTED',
      name: 'Quotation Accepted',
      subject: 'Quotation {{quote_number}} Accepted — Atlas Consultants',
      variables_hint: '{{client_name}}, {{company_name}}, {{quote_number}}, {{total_amount}}',
      body_html: `<h2>Quotation Accepted</h2>
<p>Quotation <strong>{{quote_number}}</strong> for <strong>{{company_name}}</strong> ({{client_name}}) totaling <strong>{{total_amount}}</strong> has been formally accepted.</p>
<p>Our engagement team is preparing your commercial invoice and project mobilization plan.</p>`,
    },
    {
      code: 'INVOICE_CREATED',
      name: 'Invoice Created',
      subject: 'Atlas Invoice {{invoice_number}} — Payment Requested',
      variables_hint: '{{client_name}}, {{invoice_number}}, {{subtotal}}, {{gst_amount}}, {{total_amount}}, {{due_date}}, {{status}}, {{payment_url}}',
      body_html: `<h2>Atlas Consultants — Invoice {{invoice_number}}</h2>
<p>Dear {{client_name}},</p>
<p>An invoice has been issued to your account:</p>
<ul>
  <li><strong>Invoice Number:</strong> {{invoice_number}}</li>
  <li><strong>Subtotal:</strong> {{subtotal}} | <strong>GST:</strong> {{gst_amount}} | <strong>Total:</strong> {{total_amount}}</li>
  <li><strong>Due Date:</strong> {{due_date}}</li>
  <li><strong>Status:</strong> {{status}}</li>
</ul>
<p><a href="{{payment_url}}">Pay Invoice Securely via Razorpay</a></p>`,
    },
    {
      code: 'INVOICE_REMINDER',
      name: 'Invoice Payment Reminder',
      subject: 'Payment Reminder: Atlas Invoice {{invoice_number}} ({{reminder_label}})',
      variables_hint: '{{client_name}}, {{invoice_number}}, {{total_amount}}, {{due_date}}, {{reminder_label}}, {{payment_url}}',
      body_html: `<h2>Invoice Payment Reminder ({{reminder_label}})</h2>
<p>Dear {{client_name}},</p>
<p>This is a courtesy reminder regarding Invoice <strong>{{invoice_number}}</strong> for <strong>{{total_amount}}</strong> (Due Date: {{due_date}}).</p>
<p><a href="{{payment_url}}">Complete Payment in Client Portal</a></p>`,
    },
    {
      code: 'PAYMENT_SUCCESSFUL',
      name: 'Payment Successful Confirmation',
      subject: 'Payment Successful — Atlas Consultants ({{invoice_number}})',
      variables_hint: '{{client_name}}, {{invoice_number}}, {{amount_paid}}, {{payment_date}}, {{payment_id}}, {{payment_method}}, {{receipt_url}}',
      body_html: `<h2>Payment Successful — Atlas Consultants</h2>
<p>Dear {{client_name}},</p>
<p>We have received and verified your payment:</p>
<ul>
  <li><strong>Invoice Number:</strong> {{invoice_number}}</li>
  <li><strong>Amount Paid:</strong> {{amount_paid}}</li>
  <li><strong>Payment Date:</strong> {{payment_date}}</li>
  <li><strong>Razorpay Payment ID:</strong> {{payment_id}}</li>
  <li><strong>Payment Method:</strong> {{payment_method}}</li>
</ul>
<p><a href="{{receipt_url}}">Download Official Invoice & Receipt</a></p>`,
    },
    {
      code: 'PAYMENT_FAILED',
      name: 'Payment Failed Alert',
      subject: 'Payment Could Not Be Completed — Invoice {{invoice_number}}',
      variables_hint: '{{client_name}}, {{invoice_number}}, {{amount}}, {{failure_reason}}, {{retry_url}}',
      body_html: `<h2>Payment Could Not Be Completed</h2>
<p>Dear {{client_name}},</p>
<p>Your recent payment attempt for Invoice <strong>{{invoice_number}}</strong> ({{amount}}) could not be completed.</p>
<p><strong>Details:</strong> {{failure_reason}}</p>
<p><a href="{{retry_url}}">Retry Secure Payment via Razorpay</a></p>`,
    },
    {
      code: 'REFUND_PROCESSED',
      name: 'Refund Processed',
      subject: 'Atlas Payment Refund Processed — {{invoice_number}}',
      variables_hint: '{{client_name}}, {{invoice_number}}, {{original_amount}}, {{refund_amount}}, {{refund_reference}}, {{status}}',
      body_html: `<h2>Atlas Payment Refund Notification</h2>
<p>Dear {{client_name}},</p>
<p>A refund has been processed against Invoice <strong>{{invoice_number}}</strong>:</p>
<ul>
  <li><strong>Original Amount:</strong> {{original_amount}}</li>
  <li><strong>Refund Amount:</strong> {{refund_amount}}</li>
  <li><strong>Refund Reference:</strong> {{refund_reference}}</li>
  <li><strong>Status:</strong> {{status}}</li>
</ul>`,
    },
    {
      code: 'ORDER_CONFIRMED',
      name: 'Order Confirmed',
      subject: 'Atlas Order Confirmed — {{order_number}}',
      variables_hint: '{{client_name}}, {{order_number}}, {{items_summary}}, {{amount}}, {{payment_status}}, {{portal_url}}',
      body_html: `<h2>Atlas Order Confirmed ({{order_number}})</h2>
<p>Dear {{client_name}},</p>
<p>Your order has been confirmed:</p>
<p>{{items_summary}}</p>
<p><strong>Amount:</strong> {{amount}} | <strong>Payment Status:</strong> {{payment_status}}</p>
<p>Next steps: Our delivery team is preparing activation for your engagement. Track status anytime at <a href="{{portal_url}}">{{portal_url}}</a>.</p>`,
    },
    {
      code: 'SERVICE_ACTIVATED',
      name: 'Service Activated',
      subject: 'Your Atlas Service Has Been Activated — {{order_number}}',
      variables_hint: '{{client_name}}, {{order_number}}, {{service_details}}, {{portal_url}}',
      body_html: `<h2>Your Atlas Service Has Been Activated</h2>
<p>Dear {{client_name}},</p>
<p>Order <strong>{{order_number}}</strong> is now <strong>ACTIVE</strong>.</p>
<p><strong>Activated Services:</strong> {{service_details}}</p>
<p>Access project deliverables and milestones in your Client Portal: <a href="{{portal_url}}">{{portal_url}}</a></p>`,
    },
    {
      code: 'PASSWORD_RESET',
      name: 'Password Reset & Access Security',
      subject: 'Atlas Portal Password Reset — Action Required',
      variables_hint: '{{client_name}}, {{user_id}}, {{temp_password}}, {{login_url}}, {{support_email}}',
      body_html: `<h2>Atlas Consultants — Password Reset</h2>
<p>Dear {{client_name}},</p>
<p>Your portal credentials have been reset by an administrator:</p>
<ul>
  <li><strong>Account / User ID:</strong> {{user_id}}</li>
  <li><strong>Temporary Password:</strong> <code>{{temp_password}}</code></li>
  <li><strong>Login URL:</strong> <a href="{{login_url}}">{{login_url}}</a></li>
</ul>
<p>Please sign in promptly and set a new private password. If you did not expect this change, contact {{support_email}} immediately.</p>`,
    },
  ];

  const now = new Date().toISOString();
  const findStmt = db.prepare('SELECT id FROM email_templates WHERE code = ?');
  const insertStmt = db.prepare(`
    INSERT INTO email_templates (id, code, name, subject, body_html, variables_hint, is_active, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, 1, ?)
  `);

  for (const tpl of templates) {
    if (!findStmt.get(tpl.code)) {
      insertStmt.run(
        generateId('tpl'),
        tpl.code,
        tpl.name,
        tpl.subject,
        tpl.body_html,
        tpl.variables_hint,
        now
      );
    }
  }
}

function seedDefaultSettings(): void {
  const now = new Date().toISOString();
  const defaults: Record<string, unknown> = {
    razorpay_config: {
      mode: process.env.RAZORPAY_MODE === 'live' ? 'live' : 'test',
      allowClientPartialPayment: true,
    },
    reminder_schedule: {
      enabled: true,
      offsetsDays: [7, 3, 0, -3, -7],
    },
    email_config: {
      provider: process.env.SMTP_HOST ? 'smtp' : 'sandbox',
      smtpHost: process.env.SMTP_HOST || '',
      smtpPort: Number(process.env.SMTP_PORT || 587),
      smtpSecure: false,
      smtpUser: process.env.SMTP_USER || '',
      smtpFrom: process.env.SMTP_FROM || 'Atlas Consultants <notifications@atlasconsultant.in>',
      supportEmail: 'support@atlasconsultant.in',
    },
    company_profile: {
      companyName: 'Atlas Consultants',
      legalName: 'Treton Groups and Ventures Private Limited – Branch Office',
      gstNumber: '29AOEPP3518E1ZY',
      address: '3rd Floor, A Wing, No. 1, Carlton Towers, HAL Old Airport Rd, HAL 2nd Stage, Kodihalli, Bengaluru, Karnataka – 560008',
      phone: '+91 98200 12345',
      email: 'contact@atlasconsultant.in',
    },
  };

  const findStmt = db.prepare('SELECT key FROM system_settings WHERE key = ?');
  const insertStmt = db.prepare(
    'INSERT INTO system_settings (key, value_json, updated_at) VALUES (?, ?, ?)'
  );

  for (const [key, val] of Object.entries(defaults)) {
    if (!findStmt.get(key)) {
      insertStmt.run(key, JSON.stringify(val), now);
    }
  }
}
