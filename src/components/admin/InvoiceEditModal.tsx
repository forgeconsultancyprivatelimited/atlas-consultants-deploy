import React, { useState } from 'react';
import { X } from 'lucide-react';
import { apiFetch } from '../../lib/api';

interface InvoiceEditModalProps {
  invoice: any;
  onClose: () => void;
  onSaved: () => void;
}

const money = (currency: string, n: number) =>
  currency === 'INR'
    ? `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : `${currency} ${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const InvoiceEditModal: React.FC<InvoiceEditModalProps> = ({ invoice, onClose, onSaved }) => {
  const [discountType, setDiscountType] = useState<'AMOUNT' | 'PERCENT'>('AMOUNT');
  const [discountValue, setDiscountValue] = useState<string>(String(Number(invoice.discount || 0)));
  const [dueDate, setDueDate] = useState<string>(String(invoice.due_date || '').slice(0, 10));
  const [notes, setNotes] = useState<string>(String(invoice.notes || ''));
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const subtotal = Number(invoice.subtotal || 0);
  const oldDiscount = Number(invoice.discount || 0);
  const oldTaxable = subtotal - oldDiscount;
  const gstRate = oldTaxable > 0 ? (Number(invoice.gst_amount || 0) / oldTaxable) * 100 : 18;

  const entered = Number(discountValue) || 0;
  const newDiscount = discountType === 'PERCENT' ? (subtotal * Math.min(entered, 100)) / 100 : entered;
  const newTaxable = Math.max(0, subtotal - newDiscount);
  const newGst = newTaxable * (gstRate / 100);
  const newTotal = newTaxable + newGst;
  const discountChanged = Math.abs(newDiscount - oldDiscount) > 0.004;

  const save = async () => {
    setError('');
    if (discountChanged && reason.trim().length < 3) {
      setError('Please give a reason for the discount change. It is stored in the activity log.');
      return;
    }
    setSaving(true);
    const res = await apiFetch(`/api/admin/invoices/${invoice.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        ...(discountChanged ? { discount: discountValue === '' ? 0 : Number(discountValue), discountType, reason } : {}),
        dueDate,
        notes,
      }),
    });
    setSaving(false);
    if (!res.ok) {
      setError(res.error || 'Could not save the changes.');
      return;
    }
    onSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#08090C]/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-lg w-full shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#303744]">
          <div>
            <div className="text-[10px] font-mono uppercase text-[#C7A45A]">Edit invoice</div>
            <div className="text-white font-bold font-heading">{invoice.invoice_number}</div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="p-1.5 text-slate-400 hover:text-white cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-medium mb-1">Discount</label>
            <div className="flex gap-2">
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as 'AMOUNT' | 'PERCENT')}
                className="px-3 py-2 bg-[#08090C] border border-[#303744] rounded-lg text-white"
              >
                <option value="AMOUNT">Amount ({invoice.currency})</option>
                <option value="PERCENT">Percent (%)</option>
              </select>
              <input
                type="number"
                min={0}
                step="0.01"
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                className="flex-1 px-3 py-2 bg-[#08090C] border border-[#303744] rounded-lg text-white focus:outline-none focus:border-[#C7A45A]"
              />
            </div>
          </div>

          <div className="p-3 bg-[#08090C] border border-[#303744] rounded-lg font-mono space-y-1">
            <div className="flex justify-between text-slate-400"><span>Subtotal</span><span className="text-white">{money(invoice.currency, subtotal)}</span></div>
            <div className="flex justify-between text-slate-400"><span>Discount</span><span className="text-white">-{money(invoice.currency, newDiscount)}</span></div>
            <div className="flex justify-between text-slate-400"><span>GST ({Math.round(gstRate * 100) / 100}%)</span><span className="text-white">{money(invoice.currency, newGst)}</span></div>
            <div className="flex justify-between pt-1 border-t border-[#303744] text-slate-200 font-bold">
              <span>New total</span><span className="text-[#C7A45A]">{money(invoice.currency, newTotal)}</span>
            </div>
            <div className="text-[10px] text-slate-500">Was {money(invoice.currency, Number(invoice.total_amount || 0))}</div>
          </div>

          {discountChanged && (
            <div>
              <label className="block text-slate-300 font-medium mb-1">Reason for the discount change *</label>
              <input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Loyalty discount approved by the CEO"
                className="w-full px-3 py-2 bg-[#08090C] border border-[#303744] rounded-lg text-white focus:outline-none focus:border-[#C7A45A]"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Due date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 bg-[#08090C] border border-[#303744] rounded-lg text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-slate-300 font-medium mb-1">Notes on the invoice</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 bg-[#08090C] border border-[#303744] rounded-lg text-white focus:outline-none focus:border-[#C7A45A]"
            />
          </div>

          {error && <div className="p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-red-300">{error}</div>}

          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className="px-4 py-2 text-slate-300 border border-[#303744] rounded-lg cursor-pointer">Cancel</button>
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="px-5 py-2 font-semibold text-[#08090C] bg-[#C7A45A] hover:bg-[#d5b367] rounded-lg cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
          <div className="text-[10px] text-slate-500">Every change is stored in the Activity Log with your name, the old and new values, and the reason.</div>
        </div>
      </div>
    </div>
  );
};
