import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { db, generateId } from './db.js';
import { createAdminNotification, writeAuditLog } from './security.js';
import { sendTemplatedEmail } from './emailService.js';

export type RazorpayEnvironment = 'test' | 'live';

export interface RazorpayRuntimeConfig {
  mode: RazorpayEnvironment;
  keyId: string;
  keySecret: string;
  webhookSecret: string;
  isConfigured: boolean;
  keyTypeMismatch: boolean;
}

export function getRazorpayConfig(): RazorpayRuntimeConfig {
  const row = db.prepare("SELECT value_json FROM system_settings WHERE key = 'razorpay_config'").get() as
    | { value_json: string }
    | undefined;
  const parsed = row ? (JSON.parse(row.value_json) as { mode?: RazorpayEnvironment }) : {};
  const mode: RazorpayEnvironment = parsed.mode === 'live' ? 'live' : 'test';

  const keyId =
    mode === 'live'
      ? process.env.RAZORPAY_LIVE_KEY_ID || process.env.RAZORPAY_KEY_ID || ''
      : process.env.RAZORPAY_KEY_ID || '';

  const keySecret =
    mode === 'live'
      ? process.env.RAZORPAY_LIVE_KEY_SECRET || process.env.RAZORPAY_KEY_SECRET || ''
      : process.env.RAZORPAY_KEY_SECRET || '';

  const webhookSecret =
    mode === 'live'
      ? process.env.RAZORPAY_LIVE_WEBHOOK_SECRET || process.env.RAZORPAY_WEBHOOK_SECRET || ''
      : process.env.RAZORPAY_WEBHOOK_SECRET || '';

  const keyTypeMismatch =
    Boolean(keyId) &&
    ((mode === 'live' && keyId.startsWith('rzp_test_')) ||
      (mode === 'test' && keyId.startsWith('rzp_live_')));

  return {
    mode,
    keyId,
    keySecret,
    webhookSecret,
    isConfigured: Boolean(keyId && keySecret),
    keyTypeMismatch,
  };
}

export function createRazorpayInstance(): { client: Razorpay; config: RazorpayRuntimeConfig } | null {
  const config = getRazorpayConfig();
  if (!config.isConfigured || config.keyTypeMismatch) {
    return null;
  }
  return {
    client: new Razorpay({
      key_id: config.keyId,
      key_secret: config.keySecret,
    }),
    config,
  };
}

export function verifyRazorpaySignature(orderId: string, paymentId: string, signature: string, secret: string): boolean {
  const payload = `${orderId}|${paymentId}`;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  const expectedBuf = Buffer.from(expected, 'utf8');
  const receivedBuf = Buffer.from(signature.trim(), 'utf8');
  return expectedBuf.length === receivedBuf.length && crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

export function verifyWebhookSignature(rawBody: Buffer, signatureHeader: string, webhookSecret: string): boolean {
  if (!signatureHeader || !webhookSecret) return false;
  const expected = crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex');
  const expectedBuf = Buffer.from(expected, 'utf8');
  const receivedBuf = Buffer.from(signatureHeader.trim(), 'utf8');
  return expectedBuf.length === receivedBuf.length && crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

export async function finalizeCapturedPayment(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  amountMinorUnits?: number;
  currency?: string;
  paymentMethod?: string;
  source: 'webhook' | 'razorpay_server_fetch';
  baseUrl: string;
}): Promise<{ ok: boolean; alreadyCaptured: boolean; invoiceId?: string; orderId?: string }> {
  const now = new Date().toISOString();

  // Locate invoice by razorpay_order_id OR payment by razorpay_order_id
  let invoice = db
    .prepare('SELECT * FROM invoices WHERE razorpay_order_id = ?')
    .get(params.razorpayOrderId) as any;

  let payment = db
    .prepare('SELECT * FROM payments WHERE razorpay_order_id = ? OR (razorpay_payment_id != \'\' AND razorpay_payment_id = ?)')
    .get(params.razorpayOrderId, params.razorpayPaymentId) as any;

  if (!invoice && payment?.invoice_id) {
    invoice = db.prepare('SELECT * FROM invoices WHERE id = ?').get(payment.invoice_id) as any;
  }

  if (!invoice) {
    return { ok: false, alreadyCaptured: false };
  }

  // Idempotency check: if already CAPTURED for this payment_id or invoice already PAID with this payment_id
  if (
    payment &&
    payment.status === 'CAPTURED' &&
    payment.razorpay_payment_id === params.razorpayPaymentId
  ) {
    return { ok: true, alreadyCaptured: true, invoiceId: invoice.id, orderId: invoice.order_id || undefined };
  }

  const paidAmountMajor =
    typeof params.amountMinorUnits === 'number' && params.amountMinorUnits > 0
      ? params.amountMinorUnits / 100
      : payment?.amount || Math.max(0, invoice.total_amount - (invoice.paid_amount || 0));

  const method = params.paymentMethod || payment?.payment_method || 'Razorpay Checkout';

  if (payment) {
    db.prepare(`
      UPDATE payments
      SET razorpay_payment_id = ?, status = 'CAPTURED', payment_method = ?, paid_at = ?, amount = ?
      WHERE id = ?
    `).run(params.razorpayPaymentId, method, now, paidAmountMajor, payment.id);
  } else {
    db.prepare(`
      INSERT INTO payments (
        id, client_id, invoice_id, order_id, razorpay_order_id, razorpay_payment_id,
        amount, currency, status, payment_method, paid_at, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'CAPTURED', ?, ?, ?)
    `).run(
      generateId('pay'),
      invoice.client_id,
      invoice.id,
      invoice.order_id || null,
      params.razorpayOrderId,
      params.razorpayPaymentId,
      paidAmountMajor,
      invoice.currency,
      method,
      now,
      now
    );
  }

  // Recompute cumulative captured payments on this invoice safely (prevents double counting)
  const capturedSumRow = db
    .prepare("SELECT COALESCE(SUM(amount), 0) as total_paid FROM payments WHERE invoice_id = ? AND status = 'CAPTURED'")
    .get(invoice.id) as { total_paid: number };

  const cumulativePaid = Number(capturedSumRow?.total_paid || paidAmountMajor);
  const newInvoiceStatus = cumulativePaid + 0.01 >= invoice.total_amount ? 'PAID' : 'PARTIALLY_PAID';

  db.prepare(`
    UPDATE invoices
    SET paid_amount = ?, status = ?, razorpay_payment_id = ?, paid_at = ?, updated_at = ?
    WHERE id = ?
  `).run(cumulativePaid, newInvoiceStatus, params.razorpayPaymentId, now, now, invoice.id);

  // Update linked order if present
  if (invoice.order_id) {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(invoice.order_id) as any;
    if (order) {
      db.prepare(`
        UPDATE orders
        SET payment_status = 'PAID', order_status = ?, razorpay_payment_id = ?, payment_method = ?, paid_at = ?
        WHERE id = ?
      `).run(
        order.order_status === 'ACTIVE' || order.order_status === 'COMPLETED' ? order.order_status : 'PAID',
        params.razorpayPaymentId,
        method,
        now,
        order.id
      );

      await sendTemplatedEmail({
        eventCode: 'ORDER_CONFIRMED',
        recipient: invoice.client_email,
        variables: {
          client_name: invoice.client_name,
          order_number: order.order_number,
          items_summary: `${JSON.parse(order.services_json || '[]').length} service(s), ${JSON.parse(order.products_json || '[]').length} product(s)`,
          amount: `${invoice.currency} ${order.total_amount.toLocaleString()}`,
          payment_status: 'PAID',
          portal_url: `${params.baseUrl}/client/dashboard`,
        },
        relatedClientId: invoice.client_id,
        relatedInvoiceId: invoice.id,
        relatedOrderId: order.id,
      });
    }
  }

  // Send Payment Successful email to client
  await sendTemplatedEmail({
    eventCode: 'PAYMENT_SUCCESSFUL',
    recipient: invoice.client_email,
    variables: {
      client_name: invoice.client_name,
      invoice_number: invoice.invoice_number,
      amount_paid: `${invoice.currency} ${paidAmountMajor.toLocaleString()}`,
      payment_date: now.slice(0, 10),
      payment_id: params.razorpayPaymentId,
      payment_method: method,
      receipt_url: `${params.baseUrl}/client/dashboard`,
    },
    relatedClientId: invoice.client_id,
    relatedInvoiceId: invoice.id,
    relatedOrderId: invoice.order_id || null,
  });

  // Notify assigned Atlas team member / staff
  const clientRow = db.prepare('SELECT assigned_team_member FROM clients WHERE id = ?').get(invoice.client_id) as
    | { assigned_team_member: string }
    | undefined;

  createAdminNotification({
    eventType: 'PAYMENT_RECEIVED',
    title: `Payment Captured — ${invoice.invoice_number}`,
    message: `${invoice.client_name} paid ${invoice.currency} ${paidAmountMajor.toLocaleString()} via ${method} (Ref: ${params.razorpayPaymentId}). Assigned: ${clientRow?.assigned_team_member || 'Finance Desk'}.`,
    clientId: invoice.client_id,
    clientName: invoice.client_name,
    relatedRecordType: 'invoice',
    relatedRecordId: invoice.id,
  });

  writeAuditLog({
    actorEmail: `razorpay:${params.source}`,
    actorRole: 'SYSTEM',
    action: 'PAYMENT_CAPTURED',
    module: 'Payments',
    details: `Invoice ${invoice.invoice_number} settled (${invoice.currency} ${paidAmountMajor}) via ${params.source} [${params.razorpayPaymentId}]`,
  });

  return { ok: true, alreadyCaptured: false, invoiceId: invoice.id, orderId: invoice.order_id || undefined };
}

export async function recordFailedPayment(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  reason: string;
  baseUrl: string;
}): Promise<void> {
  const now = new Date().toISOString();
  const invoice = db.prepare('SELECT * FROM invoices WHERE razorpay_order_id = ?').get(params.razorpayOrderId) as any;
  const payment = db.prepare('SELECT * FROM payments WHERE razorpay_order_id = ?').get(params.razorpayOrderId) as any;

  if (payment && payment.status !== 'CAPTURED') {
    db.prepare(`
      UPDATE payments SET status = 'FAILED', razorpay_payment_id = ?, failure_reason = ?
      WHERE id = ?
    `).run(params.razorpayPaymentId || payment.razorpay_payment_id, params.reason, payment.id);
  } else if (!payment && invoice) {
    db.prepare(`
      INSERT INTO payments (
        id, client_id, invoice_id, order_id, razorpay_order_id, razorpay_payment_id,
        amount, currency, status, payment_method, failure_reason, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'FAILED', 'Razorpay', ?, ?)
    `).run(
      generateId('pay'),
      invoice.client_id,
      invoice.id,
      invoice.order_id || null,
      params.razorpayOrderId,
      params.razorpayPaymentId || '',
      Math.max(0, invoice.total_amount - (invoice.paid_amount || 0)),
      invoice.currency,
      params.reason,
      now
    );
  }

  if (invoice) {
    // Keep invoice UNPAID if not already paid
    if (invoice.status !== 'PAID') {
      db.prepare("UPDATE invoices SET status = CASE WHEN status = 'PAID' THEN 'PAID' ELSE 'PENDING' END, updated_at = ? WHERE id = ?").run(
        now,
        invoice.id
      );
    }
    if (invoice.order_id) {
      db.prepare("UPDATE orders SET payment_status = 'FAILED' WHERE id = ? AND payment_status != 'PAID'").run(
        invoice.order_id
      );
    }

    await sendTemplatedEmail({
      eventCode: 'PAYMENT_FAILED',
      recipient: invoice.client_email,
      variables: {
        client_name: invoice.client_name,
        invoice_number: invoice.invoice_number,
        amount: `${invoice.currency} ${invoice.total_amount.toLocaleString()}`,
        failure_reason: params.reason || 'Authorization declined by issuing bank.',
        retry_url: `${params.baseUrl}/client/dashboard`,
      },
      relatedClientId: invoice.client_id,
      relatedInvoiceId: invoice.id,
      relatedOrderId: invoice.order_id || null,
    });

    createAdminNotification({
      eventType: 'PAYMENT_FAILED',
      title: `Payment Failed — ${invoice.invoice_number}`,
      message: `Payment attempt failed for ${invoice.client_name}: ${params.reason}`,
      clientId: invoice.client_id,
      clientName: invoice.client_name,
      relatedRecordType: 'invoice',
      relatedRecordId: invoice.id,
    });
  }
}

export async function processRefundUpdate(params: {
  razorpayPaymentId: string;
  refundId: string;
  refundAmountMinor: number;
  baseUrl: string;
}): Promise<void> {
  const now = new Date().toISOString();
  const payment = db
    .prepare('SELECT * FROM payments WHERE razorpay_payment_id = ?')
    .get(params.razorpayPaymentId) as any;

  if (!payment) return;

  const refundMajor = params.refundAmountMinor > 0 ? params.refundAmountMinor / 100 : payment.amount;
  const isFullRefund = refundMajor + 0.01 >= payment.amount;
  const newPayStatus = isFullRefund ? 'REFUNDED' : 'PARTIALLY_REFUNDED';

  db.prepare(`
    UPDATE payments SET status = ?, refund_reference = ?, refund_amount = ? WHERE id = ?
  `).run(newPayStatus, params.refundId, refundMajor, payment.id);

  const invoice = db.prepare('SELECT * FROM invoices WHERE id = ?').get(payment.invoice_id) as any;
  if (invoice) {
    if (isFullRefund) {
      db.prepare("UPDATE invoices SET status = 'REFUNDED', updated_at = ? WHERE id = ?").run(now, invoice.id);
    }
    if (invoice.order_id && isFullRefund) {
      db.prepare("UPDATE orders SET payment_status = 'REFUNDED', order_status = 'REFUNDED' WHERE id = ?").run(
        invoice.order_id
      );
    }

    await sendTemplatedEmail({
      eventCode: 'REFUND_PROCESSED',
      recipient: invoice.client_email,
      variables: {
        client_name: invoice.client_name,
        invoice_number: invoice.invoice_number,
        original_amount: `${invoice.currency} ${payment.amount.toLocaleString()}`,
        refund_amount: `${invoice.currency} ${refundMajor.toLocaleString()}`,
        refund_reference: params.refundId,
        status: newPayStatus,
      },
      relatedClientId: invoice.client_id,
      relatedInvoiceId: invoice.id,
      relatedOrderId: invoice.order_id || null,
    });

    createAdminNotification({
      eventType: 'REFUND',
      title: `Refund Processed — ${invoice.invoice_number}`,
      message: `${invoice.currency} ${refundMajor.toLocaleString()} refunded to ${invoice.client_name} (Ref: ${params.refundId}).`,
      clientId: invoice.client_id,
      clientName: invoice.client_name,
      relatedRecordType: 'invoice',
      relatedRecordId: invoice.id,
    });
  }
}
