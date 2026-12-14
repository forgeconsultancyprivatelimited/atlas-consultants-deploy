import { db } from './db.js';
import { escapeEmailHtml as esc, sendHtmlEmail } from './emailService.js';
import { formatInZone } from './timeUtils.js';

const OFFICE_ADDRESS = 'Atlas Consultants, 3rd Floor, A Wing, No. 1, Carlton Towers, HAL Old Airport Rd, Kodihalli, Bengaluru, Karnataka – 560008';
const PHONE_DISPLAY = '+91 63622 43524';
const SUPPORT_EMAIL = process.env.BOOKING_REPLY_EMAIL || 'enquiries@atlasconsultants.com';

interface BookingRow {
  id: string;
  booking_code: string;
  session_type: string;
  currency: string;
  total_amount: number;
  name: string;
  email: string;
  phone: string;
  company: string;
  timezone: string;
  booking_date: string;
  time_slot: string;
  meeting_format: string;
  agenda: string;
  utc_start: number | null;
  payment_id: string | null;
}

const SESSION_LABEL: Record<string, string> = {
  FOUNDER: 'Consultation with the Founder',
  STANDARD: 'Normal Consulting Session',
};

function money(currency: string, amount: number): string {
  return currency === 'INR'
    ? `₹${Number(amount).toLocaleString('en-IN')}`
    : `$${Number(amount).toLocaleString('en-US')} USD`;
}

function formatDetails(row: BookingRow): string {
  const fmt = (row.meeting_format || '').toLowerCase();
  if (fmt.includes('phone')) return `Phone call. We will call you on ${esc(row.phone || 'the number you shared')}.`;
  if (fmt.includes('person')) return `In-person meeting at ${esc(OFFICE_ADDRESS)}.`;
  return 'Video call (Google Meet). Our team will email you the meeting link before the session.';
}

function layout(title: string, bodyHtml: string): string {
  return `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#111;line-height:1.55">
  <div style="background:#000;color:#fff;padding:18px 22px;font-size:16px;letter-spacing:1px">ATLAS CONSULTANTS</div>
  <div style="padding:22px;border:1px solid #e5e5e5;border-top:0">
    <h2 style="margin:0 0 12px;font-size:18px">${esc(title)}</h2>
    ${bodyHtml}
    <p style="margin:22px 0 0;font-size:12px;color:#555">Questions? Reply to this email or reach us on ${esc(PHONE_DISPLAY)} (WhatsApp: https://wa.me/916362243524).</p>
  </div></div>`;
}

function detailsTable(row: BookingRow): string {
  const when = row.utc_start ? formatInZone(row.utc_start, row.timezone) : `${row.booking_date} at ${row.time_slot} (${row.timezone})`;
  const rows: Array<[string, string]> = [
    ['Booking reference', row.booking_code],
    ['Session', SESSION_LABEL[row.session_type] || row.session_type],
    ['When', when],
    ['Format', formatDetails(row)],
    ['Amount paid', money(row.currency, row.total_amount)],
  ];
  return `<table style="border-collapse:collapse;width:100%;font-size:14px">${rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 10px 6px 0;color:#555;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:6px 0"><strong>${k === 'Format' ? v : esc(v)}</strong></td></tr>`
    )
    .join('')}</table>`;
}

export async function sendBookingConfirmation(row: BookingRow): Promise<void> {
  const html = layout(
    'Your consultation is confirmed',
    `<p>Hello ${esc(row.name)},</p><p>Thank you. Your payment was received and your session is booked.</p>${detailsTable(row)}
     <p style="margin-top:14px">We will send a reminder 24 hours and 1 hour before the session.</p>`
  );
  await sendHtmlEmail({
    eventCode: 'BOOKING_CONFIRMED',
    recipient: row.email,
    subject: `Consultation confirmed – ${row.booking_code}`,
    html,
    replyTo: SUPPORT_EMAIL,
  });

  // Internal copy for the team, with one-click WhatsApp to the client.
  const digits = (row.phone || '').replace(/[^\d]/g, '');
  const waLink = digits
    ? `https://wa.me/${digits}?text=${encodeURIComponent(`Hello ${row.name}, this is Atlas Consultants confirming your session ${row.booking_code}.`)}`
    : '';
  const notify = (process.env.BOOKING_NOTIFY_EMAILS || 'sarvesh@atlasconsultant.in')
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean);
  const internal = layout(
    'New paid consultation booking',
    `<p><strong>${esc(row.name)}</strong>${row.company ? ` (${esc(row.company)})` : ''}<br/>${esc(row.email)}${row.phone ? ` · ${esc(row.phone)}` : ''}</p>
     ${detailsTable(row)}
     <p style="margin-top:12px"><strong>Agenda:</strong> ${esc(row.agenda || 'Not provided')}</p>
     ${waLink ? `<p><a href="${waLink}">Message the client on WhatsApp</a></p>` : ''}`
  );
  for (const to of notify) {
    await sendHtmlEmail({ eventCode: 'BOOKING_INTERNAL', recipient: to, subject: `New booking ${row.booking_code}: ${row.name}`, html: internal, replyTo: row.email });
  }
}

export async function sendBookingReminder(row: BookingRow, kind: '24h' | '1h'): Promise<void> {
  const lead = kind === '24h' ? 'Your consultation is tomorrow' : 'Your consultation starts in about an hour';
  const html = layout(lead, `<p>Hello ${esc(row.name)},</p><p>A quick reminder of your session with Atlas Consultants.</p>${detailsTable(row)}`);
  await sendHtmlEmail({
    eventCode: kind === '24h' ? 'BOOKING_REMINDER_24H' : 'BOOKING_REMINDER_1H',
    recipient: row.email,
    subject: `${kind === '24h' ? 'Reminder (24 hours)' : 'Starting soon (1 hour)'}: consultation ${row.booking_code}`,
    html,
    replyTo: SUPPORT_EMAIL,
  });
}

/** Called every few minutes: sends the 24-hour and 1-hour reminders for upcoming paid bookings. */
export async function processBookingReminders(): Promise<void> {
  const now = Date.now();
  const rows = db
    .prepare("SELECT * FROM consultation_bookings WHERE status = 'PAID' AND utc_start IS NOT NULL AND utc_start > ?")
    .all(now) as any[];
  for (const row of rows) {
    const untilStart = row.utc_start - now;
    try {
      if (!row.rem1_sent && untilStart <= 60 * 60 * 1000) {
        db.prepare('UPDATE consultation_bookings SET rem1_sent = 1, rem24_sent = 1 WHERE id = ?').run(row.id);
        await sendBookingReminder(row, '1h');
      } else if (!row.rem24_sent && untilStart <= 24 * 60 * 60 * 1000) {
        db.prepare('UPDATE consultation_bookings SET rem24_sent = 1 WHERE id = ?').run(row.id);
        await sendBookingReminder(row, '24h');
      }
    } catch (err) {
      console.warn('[Booking reminders]', err);
    }
  }
}
