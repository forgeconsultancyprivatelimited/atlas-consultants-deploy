import React from 'react';
import { Printer, X } from 'lucide-react';
import { OFFICIAL_ATLAS_LOGO_SRC } from './AtlasLogo';
import {
  BANK_DETAILS,
  COMPANY_PROFILE,
  PAYMENT_CONDITIONS,
  PAYMENT_INTRO,
  PAYMENT_REFERENCE_NOTE,
  SHOW_GSTIN_ON_INVOICES,
} from '../lib/companyProfile';

export interface PrintableInvoiceData {
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  status: string;
  clientName: string;
  companyName?: string;
  clientEmail?: string;
  clientAddress?: string;
  gstin?: string;
  currency: string;
  items: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    discount?: number;
    taxableValue?: number;
    gstPercent?: number;
    gstAmount?: number;
    amount: number;
  }>;
  subtotal: number;
  discount?: number;
  gstAmount: number;
  totalAmount: number;
  paidAmount?: number;
  razorpayPaymentId?: string;
  paidAt?: string;
  notes?: string;
}

interface InvoicePdfModalProps {
  invoice: PrintableInvoiceData | null;
  onClose: () => void;
  title?: string;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const longDate = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
  if (!m) return iso || '';
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}`;
};

export const InvoicePdfModal: React.FC<InvoicePdfModalProps> = ({
  invoice,
  onClose,
  title = 'OFFICIAL TAX INVOICE & PAYMENT RECEIPT',
}) => {
  if (!invoice) return null;

  const fmt = (val: number) => {
    if (invoice.currency === 'INR') {
      return `₹${Number(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    return `${invoice.currency} ${Number(val || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // GST split: buyer in the same state as Atlas (Karnataka, code 29) pays CGST + SGST; everyone else IGST.
  const taxableBase = Math.max(0, (invoice.subtotal || 0) - (invoice.discount || 0));
  const derivedRate = taxableBase > 0 ? Math.round(((invoice.gstAmount || 0) / taxableBase) * 100) : 18;
  const gstRate = invoice.items[0]?.gstPercent ?? (derivedRate || 18);
  const sameState = (invoice.gstin || '').trim().startsWith(COMPANY_PROFILE.gstStateCode);
  const halfTax = (invoice.gstAmount || 0) / 2;

  return (
    <div className="fixed inset-0 z-50 bg-[#08090C]/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <style>{`
        @page { size: A4; margin: 8mm; }
        @media print {
          body * { visibility: hidden !important; }
          #atlas-invoice-sheet, #atlas-invoice-sheet * { visibility: visible !important; }
          #atlas-invoice-sheet { position: absolute !important; left: 0; top: 0; width: 100% !important; max-height: none !important; overflow: visible !important; box-shadow: none !important; margin: 0 !important; border-radius: 0 !important; }
          .atlas-invoice-band { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .atlas-keep-together { break-inside: avoid; }
        }
      `}</style>

      <div
        id="atlas-invoice-sheet"
        className="bg-white text-[#111] rounded-xl max-w-3xl w-full shadow-2xl relative my-8 max-h-[92vh] overflow-y-auto font-serif"
      >
        {/* Screen-only action bar */}
        <div className="flex justify-between items-center px-6 py-3 border-b border-slate-200 print:hidden bg-white sticky top-0 z-10 font-sans">
          <span className="text-xs font-mono font-bold text-slate-500 uppercase tracking-widest">{title}</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#08090C] text-white text-xs font-semibold rounded hover:bg-slate-800 cursor-pointer"
            >
              <Printer size={13} />
              <span>Download PDF / Print</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice preview"
              className="p-1.5 text-slate-500 hover:text-black rounded cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Letterhead */}
        <div className="atlas-invoice-band bg-black text-white px-8 py-5 flex items-center justify-between gap-6 font-sans">
          <div className="flex items-center gap-5 min-w-0">
            <img
              src={OFFICIAL_ATLAS_LOGO_SRC}
              alt="Atlas Consultants"
              className="w-28 h-28 object-contain shrink-0"
            />
            <div className="text-[11px] leading-snug text-white/90 min-w-0">
              <div className="text-sm font-bold text-white">{COMPANY_PROFILE.brandName}</div>
              <div>{COMPANY_PROFILE.unitOf}</div>
              <div>{COMPANY_PROFILE.legalName}</div>
              {COMPANY_PROFILE.addressLines.map((line) => (
                <div key={line}>{line}</div>
              ))}
              {SHOW_GSTIN_ON_INVOICES && <div>GSTIN: {COMPANY_PROFILE.gstin}</div>}
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-lg tracking-wider font-light">TAX INVOICE</div>
            <div className="text-lg tracking-wider font-light tabular-nums">{invoice.invoiceNumber}</div>
          </div>
        </div>

        <div className="px-8 sm:px-10 py-8 text-[13px] leading-relaxed">
          {/* Bill to / dates */}
          <div className="flex justify-between gap-6 mb-8">
            <div>
              <div className="font-bold">Bill to</div>
              <div>{invoice.companyName || invoice.clientName}</div>
              {invoice.companyName && <div>Attn: {invoice.clientName}</div>}
              {invoice.clientEmail && <div>{invoice.clientEmail}</div>}
              {invoice.clientAddress && <div className="whitespace-pre-line">{invoice.clientAddress}</div>}
              {SHOW_GSTIN_ON_INVOICES && invoice.gstin && <div>GSTIN: {invoice.gstin}</div>}
            </div>
            <div className="text-right tabular-nums">
              <div>Date: {longDate(invoice.issueDate)}</div>
              <div>Due: {longDate(invoice.dueDate)}</div>
              {invoice.status && <div className="mt-1 text-[11px] uppercase tracking-wider text-slate-600">Status: {invoice.status}</div>}
              {invoice.razorpayPaymentId && (
                <div className="text-[11px] text-slate-600">Razorpay Ref: {invoice.razorpayPaymentId}</div>
              )}
              {invoice.paidAt && <div className="text-[11px] text-slate-600">Settled: {longDate(invoice.paidAt)}</div>}
            </div>
          </div>

          {/* Line items */}
          <table className="w-full text-left mb-6">
            <thead>
              <tr className="border-b-2 border-black text-[12px]">
                <th className="py-2 pl-2 font-bold">Description</th>
                <th className="py-2 w-14 text-center font-bold">Qty</th>
                <th className="py-2 w-28 text-right font-bold">Rate</th>
                <th className="py-2 w-28 text-right pr-2 font-bold">Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, idx) => (
                <tr key={idx} className="border-b border-slate-200 align-top">
                  <td className="py-2.5 pl-2 pr-3">{item.description}</td>
                  <td className="py-2.5 text-center tabular-nums">{item.quantity}</td>
                  <td className="py-2.5 text-right tabular-nums">{fmt(item.unitPrice)}</td>
                  <td className="py-2.5 text-right pr-2 tabular-nums">{fmt(item.quantity * item.unitPrice)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div className="flex justify-end mb-8 atlas-keep-together">
            <div className="w-72 text-[13px]">
              <div className="flex justify-between py-1">
                <span>Subtotal</span>
                <span className="tabular-nums">{fmt(invoice.subtotal)}</span>
              </div>
              {(invoice.discount || 0) > 0 && (
                <div className="flex justify-between py-1">
                  <span>Discount</span>
                  <span className="tabular-nums">-{fmt(invoice.discount || 0)}</span>
                </div>
              )}
              {sameState ? (
                <>
                  <div className="flex justify-between py-1">
                    <span>CGST ({gstRate / 2}%)</span>
                    <span className="tabular-nums">{fmt(halfTax)}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span>SGST ({gstRate / 2}%)</span>
                    <span className="tabular-nums">{fmt(halfTax)}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between py-1">
                  <span>IGST ({gstRate}%)</span>
                  <span className="tabular-nums">{fmt(invoice.gstAmount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t-2 border-black mt-1 pt-2 text-base font-bold">
                <span>Total</span>
                <span className="tabular-nums">{fmt(invoice.totalAmount)}</span>
              </div>
              {invoice.paidAmount !== undefined && invoice.paidAmount > 0 && (
                <div className="flex justify-between pt-2 text-[12px]">
                  <span>Amount paid</span>
                  <span className="tabular-nums">{fmt(invoice.paidAmount)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Notes: payment and banking details */}
          <div className="text-[12px] leading-relaxed space-y-3">
            <div className="font-bold text-[13px]">Notes</div>
            {invoice.notes && <div className="whitespace-pre-line">{invoice.notes}</div>}

            <div className="font-semibold uppercase tracking-wide pt-1">Payment &amp; Banking Details</div>
            <p>{PAYMENT_INTRO}</p>

            <div className="atlas-keep-together">
              <div className="font-semibold">Bank Transfer Details</div>
              <div><span className="font-semibold">Account Holder:</span> {BANK_DETAILS.accountHolder}</div>
              <div><span className="font-semibold">Account Number:</span> {BANK_DETAILS.accountNumber}</div>
              <div><span className="font-semibold">IFSC:</span> {BANK_DETAILS.ifsc}</div>
              <div><span className="font-semibold">Bank:</span> {BANK_DETAILS.bank}</div>
            </div>

            <div className="atlas-keep-together">
              <div className="font-semibold">Payment Reference / Notes</div>
              <p>For every bank transfer, the Client is requested to mention:</p>
              <p className="font-semibold">Client Name – Invoice No. – Project / Service Name</p>
              <p>Example: ABC PRIVATE LIMITED – INV-001 – SEO SERVICES – NOV 2026</p>
              <p>{PAYMENT_REFERENCE_NOTE}</p>
            </div>

            <div>
              <div className="font-semibold">Payment Conditions:</div>
              <ol className="list-decimal list-outside pl-5 space-y-1">
                {PAYMENT_CONDITIONS.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ol>
            </div>
          </div>

          {/* Signature */}
          <div className="mt-10 text-[13px] atlas-keep-together">
            <div>{COMPANY_PROFILE.signatory.forLine}</div>
            <div className="font-semibold">{COMPANY_PROFILE.signatory.entity}</div>
            <div className="h-10" />
            <div>{COMPANY_PROFILE.signatory.name}</div>
            <div>{COMPANY_PROFILE.signatory.title}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
