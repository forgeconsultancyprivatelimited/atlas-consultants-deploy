import crypto from 'node:crypto';
import { AsyncLocalStorage } from 'node:async_hooks';
import type { NextFunction, Request, Response } from 'express';
import { db, DbClient, DbUser, generateId, STAFF_ROLES, StaffRole, UserRole } from './db.js';

export type Permission =
  | 'dashboard:view'
  | 'clients:read'
  | 'clients:write'
  | 'crm:read'
  | 'crm:write'
  | 'catalog:read'
  | 'catalog:write'
  | 'quotations:read'
  | 'quotations:write'
  | 'invoices:read'
  | 'invoices:write'
  | 'orders:read'
  | 'orders:write'
  | 'payments:read'
  | 'payments:reconcile'
  | 'refunds:write'
  | 'projects:read'
  | 'projects:write'
  | 'analytics:view'
  | 'team:read'
  | 'team:manage'
  | 'settings:razorpay'
  | 'settings:email'
  | 'settings:system'
  | 'notifications:read'
  | 'audit:read';

const ROLE_PERMISSIONS: Record<StaffRole, Permission[] | ['*']> = {
  SUPER_ADMIN: ['*'],
  ADMIN: ['*'],
  MANAGING_DIRECTOR: [
    'dashboard:view',
    'clients:read',
    'clients:write',
    'crm:read',
    'crm:write',
    'catalog:read',
    'catalog:write',
    'quotations:read',
    'quotations:write',
    'invoices:read',
    'invoices:write',
    'orders:read',
    'orders:write',
    'payments:read',
    'payments:reconcile',
    'projects:read',
    'projects:write',
    'analytics:view',
    'team:read',
    'notifications:read',
    'audit:read',
  ],
  CEO: [
    'dashboard:view',
    'clients:read',
    'clients:write',
    'crm:read',
    'crm:write',
    'catalog:read',
    'catalog:write',
    'quotations:read',
    'quotations:write',
    'invoices:read',
    'invoices:write',
    'orders:read',
    'orders:write',
    'projects:read',
    'projects:write',
    'team:read',
    'analytics:view',
    'notifications:read',
  ],
  CFO: [
    'dashboard:view',
    'clients:read',
    'quotations:read',
    'invoices:read',
    'invoices:write',
    'orders:read',
    'payments:read',
    'payments:reconcile',
    'refunds:write',
    'analytics:view',
    'notifications:read',
    'audit:read',
  ],
  CTO: [
    'dashboard:view',
    'clients:read',
    'crm:read',
    'catalog:read',
    'orders:read',
    'projects:read',
    'projects:write',
    'analytics:view',
    'team:read',
    'notifications:read',
    'audit:read',
  ],
  CHRO: [
    'dashboard:view',
    'clients:read',
    'projects:read',
    'team:read',
    'notifications:read',
  ],
  MARKETING_CLIENT: [
    'dashboard:view',
    'clients:read',
    'clients:write',
    'crm:read',
    'crm:write',
    'catalog:read',
    'quotations:read',
    'quotations:write',
    'invoices:read',
    'orders:read',
    'payments:read',
    'notifications:read',
  ],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  if (role === 'CLIENT') return false;
  const perms = ROLE_PERMISSIONS[role];
  if (!perms) return false;
  if ((perms as string[]).includes('*')) return true;
  return (perms as Permission[]).includes(permission);
}

export function getPermissionsList(role: UserRole): string[] {
  if (role === 'CLIENT') return ['client:portal'];
  const perms = ROLE_PERMISSIONS[role];
  if (!perms) return [];
  return [...perms];
}

export const SESSION_COOKIE_NAME = 'atlas_session';
const SESSION_TTL_HOURS = 24;

function hashToken(rawToken: string): string {
  const secret = process.env.SESSION_SECRET || 'atlas-dev-fallback-session-key';
  return crypto.createHmac('sha256', secret).update(rawToken).digest('hex');
}

export function createSession(user: DbUser): { rawToken: string; expiresAt: string } {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_HOURS * 3600 * 1000).toISOString();

  db.prepare(`
    INSERT INTO sessions (id, token_hash, user_id, role, expires_at, revoked, created_at)
    VALUES (?, ?, ?, ?, ?, 0, ?)
  `).run(generateId('sess'), tokenHash, user.id, user.role, expiresAt, now.toISOString());

  db.prepare('UPDATE users SET last_login = ? WHERE id = ?').run(now.toISOString(), user.id);

  return { rawToken, expiresAt };
}

export function revokeSessionByToken(rawToken: string): void {
  const tokenHash = hashToken(rawToken);
  db.prepare('UPDATE sessions SET revoked = 1 WHERE token_hash = ?').run(tokenHash);
}

export function revokeAllUserSessions(userId: string): void {
  db.prepare('UPDATE sessions SET revoked = 1 WHERE user_id = ?').run(userId);
}

export function setSessionCookie(res: Response, rawToken: string, expiresAt: string): void {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    expires: new Date(expiresAt),
    path: '/',
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) result[key] = decodeURIComponent(val);
  }
  return result;
}

export function extractRawToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[SESSION_COOKIE_NAME] || null;
}

export interface AuthenticatedRequest extends Request {
  authUser?: DbUser;
  authClient?: DbClient | null;
  rawToken?: string;
}

export function authenticateSession(req: AuthenticatedRequest): DbUser | null {
  const rawToken = extractRawToken(req);
  if (!rawToken) return null;
  const tokenHash = hashToken(rawToken);

  const row = db.prepare(`
    SELECT s.id as session_id, s.expires_at, s.revoked, u.*
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ?
  `).get(tokenHash) as (DbUser & { session_id: string; expires_at: string; revoked: number }) | undefined;

  if (!row) return null;
  if (row.revoked === 1) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) return null;
  if (row.status !== 'ACTIVE') return null;

  req.authUser = {
    id: row.id,
    name: row.name,
    email: row.email,
    password_hash: row.password_hash,
    role: row.role,
    status: row.status,
    must_reset_password: row.must_reset_password,
    created_at: row.created_at,
    last_login: row.last_login,
  };
  req.rawToken = rawToken;

  if (row.role === 'CLIENT') {
    const client = db.prepare('SELECT * FROM clients WHERE user_id = ?').get(row.id) as DbClient | undefined;
    if (!client || client.status !== 'ACTIVE') {
      return null;
    }
    req.authClient = client;
  }

  return req.authUser;
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const user = authenticateSession(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required. Please log in.' });
    return;
  }
  next();
}

export function requireClient(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const user = authenticateSession(req);
  if (!user) {
    res.status(401).json({ error: 'Client authentication required.' });
    return;
  }
  if (user.role !== 'CLIENT' || !req.authClient) {
    res.status(403).json({ error: 'Access denied. Client portal access requires an active CLIENT account.' });
    return;
  }
  next();
}

export function requireStaff(permission?: Permission) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const user = authenticateSession(req);
    if (!user) {
      res.status(401).json({ error: 'Admin authentication required.' });
      return;
    }
    if (!STAFF_ROLES.includes(user.role as StaffRole)) {
      writeAuditLog({
        actorUserId: user.id,
        actorEmail: user.email,
        actorRole: user.role,
        action: 'UNAUTHORIZED_ADMIN_ACCESS_ATTEMPT',
        module: 'Security',
        details: `Non-staff user (${user.role}) attempted to access ${req.method} ${req.originalUrl}`,
        ipAddress: req.ip || '',
      });
      res.status(403).json({ error: 'Forbidden: Admin authorization required.' });
      return;
    }
    if (permission && !hasPermission(user.role, permission)) {
      writeAuditLog({
        actorUserId: user.id,
        actorEmail: user.email,
        actorRole: user.role,
        action: 'PERMISSION_DENIED',
        module: 'Security',
        details: `Role ${user.role} lacks ${permission} for ${req.method} ${req.originalUrl}`,
        ipAddress: req.ip || '',
      });
      res.status(403).json({ error: `Forbidden: Missing permission (${permission}).` });
      return;
    }
    next();
  };
}

// In-memory sliding window rate limiter for auth endpoints
const rateBuckets = new Map<string, number[]>();

export function rateLimitAuth(maxAttempts = 15, windowMs = 60_000) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${req.path}:${ip}`;
    const now = Date.now();
    const recent = (rateBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
    if (recent.length >= maxAttempts) {
      res.setHeader('Retry-After', String(Math.ceil(windowMs / 1000)));
      res.status(429).json({
        error: 'Too many authentication attempts. Please wait a minute before retrying.',
      });
      return;
    }
    recent.push(now);
    rateBuckets.set(key, recent);
    next();
  };
}

// Tracks whether a request already wrote its own named audit entry, so the catch-all
// trail middleware only adds an entry for changes nobody logged explicitly.
export const auditContext = new AsyncLocalStorage<{ logged: boolean }>();

export function writeAuditLog(params: {
  actorUserId?: string | null;
  actorEmail: string;
  actorRole: string;
  action: string;
  module: string;
  details: string;
  ipAddress?: string;
}): void {
  const ctx = auditContext.getStore();
  if (ctx) ctx.logged = true;
  db.prepare(`
    INSERT INTO audit_logs (id, actor_user_id, actor_email, actor_role, action, module, details, ip_address, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    generateId('aud'),
    params.actorUserId || null,
    params.actorEmail,
    params.actorRole,
    params.action,
    params.module,
    params.details,
    params.ipAddress || '',
    new Date().toISOString()
  );
}

export function createAdminNotification(params: {
  eventType: string;
  title: string;
  message: string;
  clientId?: string | null;
  clientName?: string;
  relatedRecordType?: string;
  relatedRecordId?: string;
  targetRole?: string;
}): void {
  db.prepare(`
    INSERT INTO notifications (
      id, target_role, target_user_id, event_type, title, message,
      client_id, client_name, related_record_type, related_record_id, is_read, created_at
    ) VALUES (?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, 0, ?)
  `).run(
    generateId('ntf'),
    params.targetRole || 'ALL_STAFF',
    params.eventType,
    params.title,
    params.message,
    params.clientId || null,
    params.clientName || '',
    params.relatedRecordType || '',
    params.relatedRecordId || '',
    new Date().toISOString()
  );
}
