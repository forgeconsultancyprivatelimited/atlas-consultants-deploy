import React from 'react';
import { Printer, X } from 'lucide-react';
import { AtlasSymbol } from './AtlasLogo';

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

export const InvoicePdfModal: React.FC<InvoicePdfModalProps> = ({
  invoice,
  onClose,
  title = 'OFFICIAL TAX INVOICE & PAYMENT RECEIPT',
}) => {
  if (!invoice) return null;

  const fmt = (val: number) => {
    if (invoice.currency === 'INR') {
      return `₹${Number(val || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
    }
    return `${invoice.currency} ${Number(val || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#08090C]/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white text-[#08090C] rounded-xl max-w-3xl w-full p-8 sm:p-12 shadow-2xl relative my-8 max-h-[92vh] overflow-y-auto">
        <div className="flex justify-between items-center pb-5 border-b border-slate-200 mb-8 print:hidden">
          <span className="text-xs font-mono font-bold text-slate-500 uppercase tracking-widest">
            {title}
          </span>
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

        <div className="flex justify-between items-start mb-8">
          <div className="flex items-start gap-3.5">
            <AtlasSymbol size={44} colorScheme="light" />
            <div>
              <div className="text-2xl font-extrabold font-heading tracking-widest text-[#08090C]">
                ATLAS CONSULTANTS
              </div>
              <div className="text-[11px] text-slate-600 font-medium">
                Atlas Strategic Advisory & Transformation Pvt Ltd
              </div>
              <div className="text-[11px] text-slate-500 mt-1 leading-tight">
                Level 14, One Horizon Center, Gurugram, NCR, India<br />
                GSTIN: 07AAACA1234F1Z5 · contact@atlasconsultant.in
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xl font-bold font-mono text-[#08090C] tabular-nums">
              {invoice.invoiceNumber}
            </div>
            <div className="text-xs text-slate-600 mt-1 tabular-nums">
              Issue Date: {invoice.issueDate.slice(0, 10)}<br />
              Due Date: {invoice.dueDate.slice(0, 10)}
            </div>
            <div className="mt-2 text-xs font-mono font-bold uppercase text-slate-900">
              Status: {invoice.status}
            </div>
          </div>
        </div>

        <div className="mb-8 p-4 bg-slate-50 rounded border border-slate-200 text-xs grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <span className="text-[10px] font-mono uppercase text-slate-500 block mb-1">
              Billed To
            </span>
            <div className="text-sm font-bold text-slate-900">
              {invoice.companyName || invoice.clientName}
            </div>
            {invoice.companyName && (
              <div className="text-slate-700">Attn: {invoice.clientName}</div>
            )}
            {invoice.clientEmail && <div className="text-slate-600">{invoice.clientEmail}</div>}
            {invoice.clientAddress && <div className="text-slate-600 mt-0.5">{invoice.clientAddress}</div>}
            {invoice.gstin && (
              <div className="text-slate-700 font-mono mt-1">GSTIN: {invoice.gstin}</div>
            )}
          </div>

          <div className="sm:text-right">
            <span className="text-[10px] font-mono uppercase text-slate-500 block mb-1">
              Payment Settlement Reference
            </span>
            <div className="font-mono text-slate-800">
              Razorpay Ref: {invoice.razorpayPaymentId || 'Pending'}
            </div>
            {invoice.paidAt && (
              <div className="font-mono text-slate-600 mt-0.5">
                Settled On: {invoice.paidAt.slice(0, 10)}
              </div>
            )}
          </div>
        </div>

        <table className="w-full text-left text-xs mb-8">
          <thead className="border-b-2 border-slate-900 text-[10px] uppercase font-mono text-slate-500">
            <tr>
              <th className="py-2">Description</th>
              <th className="py-2 w-14 text-center">Qty</th>
              <th className="py-2 w-24 text-right">Unit Price</th>
              <th className="py-2 w-20 text-right">GST</th>
              <th className="py-2 w-28 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {invoice.items.map((item, idx) => (
              <tr key={idx}>
                <td className="py-3 font-medium text-slate-900">{item.description}</td>
                <td className="py-3 text-center tabular-nums">{item.quantity}</td>
                <td className="py-3 text-right font-mono tabular-nums">{fmt(item.unitPrice)}</td>
                <td className="py-3 text-right font-mono tabular-nums">
                  {item.gstAmount !== undefined ? fmt(item.gstAmount) : `${item.gstPercent ?? 18}%`}
                </td>
                <td className="py-3 text-right font-mono font-bold tabular-nums">{fmt(item.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="border-t border-slate-300 pt-4 flex justify-end mb-8">
          <div className="w-72 space-y-1.5 text-xs text-slate-700">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="font-mono tabular-nums">{fmt(invoice.subtotal)}</span>
            </div>
            {(invoice.discount || 0) > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount:</span>
                <span className="font-mono tabular-nums">-{fmt(invoice.discount || 0)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>GST / Tax:</span>
              <span className="font-mono tabular-nums">{fmt(invoice.gstAmount)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-900">
              <span>Total:</span>
              <span className="font-mono tabular-nums">{fmt(invoice.totalAmount)}</span>
            </div>
            {invoice.paidAmount !== undefined && (
              <div className="flex justify-between text-emerald-700 font-semibold pt-1">
                <span>Paid Amount:</span>
                <span className="font-mono tabular-nums">{fmt(invoice.paidAmount)}</span>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 bg-slate-50 rounded border border-slate-200 text-[11px] text-slate-600 space-y-1">
          <div className="font-bold text-slate-900 uppercase font-mono text-[10px]">
            Remittance & Compliance Notes
          </div>
          <div>
            HDFC Bank Ltd · A/C: 50200088921102 · IFSC: HDFC0001202 · SWIFT: HDFCINBBXXX
          </div>
          {invoice.notes && <div className="pt-1 text-slate-500">{invoice.notes}</div>}
        </div>
      </div>
    </div>
  );
};
