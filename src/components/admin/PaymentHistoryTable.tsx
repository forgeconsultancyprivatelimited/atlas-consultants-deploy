import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  RotateCcw,
  Search,
} from 'lucide-react';
import { CurrencyCode } from '../../types/crm';
import { formatCurrency } from '../../context/CrmContext';

export interface PaymentHistoryRow {
  id: string;
  paymentCode: string;
  paymentDate: string;
  clientName: string;
  invoiceId: string;
  invoiceNumber: string;
  amount: number;
  currency: CurrencyCode;
  paymentMethod: string;
  transactionReference: string;
  status: string;
  reconciliationStatus?: string;
  invoiceStatus?: string;
  orderNumber?: string;
}

interface PaymentHistoryTableProps {
  transactions: PaymentHistoryRow[];
  onSelectInvoice?: (invoiceIdOrNumber: string) => void;
  title?: string;
  subtitle?: string;
}

export const PaymentHistoryTable: React.FC<PaymentHistoryTableProps> = ({
  transactions,
  onSelectInvoice,
  title = 'Payment History',
  subtitle = 'Transaction settlement log with status, date, payment method, and linked invoice access.',
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return transactions.filter((tx) => {
      const normalizedStatus = tx.status.toUpperCase();
      const matchesStatus =
        statusFilter === 'ALL' ||
        normalizedStatus === statusFilter ||
        (statusFilter === 'CAPTURED' && normalizedStatus === 'CONFIRMED');
      const matchesQuery =
        !q ||
        tx.clientName.toLowerCase().includes(q) ||
        tx.invoiceNumber.toLowerCase().includes(q) ||
        tx.paymentCode.toLowerCase().includes(q) ||
        tx.transactionReference.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [transactions, searchQuery, statusFilter]);

  const renderStatus = (rawStatus: string) => {
    const status = rawStatus.toUpperCase();
    if (status === 'CAPTURED' || status === 'CONFIRMED' || status === 'PAID') {
      return (
        <span className="inline-flex items-center gap-1.5 text-emerald-400 font-mono text-[11px] font-medium">
          <CheckCircle2 size={13} />
          <span>{rawStatus}</span>
        </span>
      );
    }
    if (status === 'FAILED') {
      return (
        <span className="inline-flex items-center gap-1.5 text-rose-400 font-mono text-[11px] font-medium">
          <AlertCircle size={13} />
          <span>{rawStatus}</span>
        </span>
      );
    }
    if (status === 'REFUNDED' || status === 'PARTIALLY_REFUNDED') {
      return (
        <span className="inline-flex items-center gap-1.5 text-sky-400 font-mono text-[11px] font-medium">
          <RotateCcw size={13} />
          <span>{rawStatus}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-amber-300 font-mono text-[11px] font-medium">
        <Clock size={13} />
        <span>{rawStatus}</span>
      </span>
    );
  };

  const showReconciliation = useMemo(
    () => transactions.some((tx) => Boolean(tx.reconciliationStatus)),
    [transactions]
  );

  const renderReconciliationBadge = (rawRec?: string) => {
    const rec = (rawRec || 'PENDING').toUpperCase();
    if (rec === 'MATCHED') {
      return (
        <span className="inline-block px-2 py-0.5 rounded-sm bg-emerald-950/60 border border-emerald-700/60 text-emerald-300 font-mono text-[10px] uppercase">
          MATCHED
        </span>
      );
    }
    if (rec === 'FAILED') {
      return (
        <span className="inline-block px-2 py-0.5 rounded-sm bg-rose-950/60 border border-rose-700/60 text-rose-300 font-mono text-[10px] uppercase">
          FAILED
        </span>
      );
    }
    if (rec === 'REFUNDED') {
      return (
        <span className="inline-block px-2 py-0.5 rounded-sm bg-sky-950/60 border border-sky-700/60 text-sky-300 font-mono text-[10px] uppercase">
          REFUNDED
        </span>
      );
    }
    return (
      <span className="inline-block px-2 py-0.5 rounded-sm bg-amber-950/60 border border-amber-700/60 text-amber-300 font-mono text-[10px] uppercase">
        {rec.replace(/_/g, ' ')}
      </span>
    );
  };

  return (
    <div className="bg-[#171A20] border border-[#303744] rounded-xl overflow-hidden">
      <div className="p-5 border-b border-[#303744] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-white font-heading">
            {title} ({transactions.length})
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search ref, client, invoice..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 w-52"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#08090C] border border-[#303744] rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
          >
            <option value="ALL">All Statuses</option>
            <option value="CAPTURED">Captured / Confirmed</option>
            <option value="AUTHORIZED">Authorized</option>
            <option value="CREATED">Created</option>
            <option value="FAILED">Failed</option>
            <option value="REFUNDED">Refunded</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#08090C] border-b border-[#303744] text-[10px] font-mono uppercase text-slate-400">
            <tr>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Client</th>
              <th className="py-3 px-4">Invoice Link</th>
              <th className="py-3 px-4">Status</th>
              {showReconciliation && <th className="py-3 px-4">Reconciliation</th>}
              <th className="py-3 px-4">Method</th>
              <th className="py-3 px-4">Transaction Ref</th>
              <th className="py-3 px-4 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#303744]/40">
            {filtered.map((tx) => (
              <tr key={tx.id} className="hover:bg-[#08090C]/50 transition-colors">
                <td className="py-3 px-4 font-mono text-slate-300 tabular-nums whitespace-nowrap">
                  {tx.paymentDate}
                </td>
                <td className="py-3 px-4 text-white font-medium">
                  {tx.clientName}
                </td>
                <td className="py-3 px-4">
                  {onSelectInvoice ? (
                    <button
                      type="button"
                      onClick={() => onSelectInvoice(tx.invoiceId || tx.invoiceNumber)}
                      className="inline-flex items-center gap-1 font-mono text-[#C7A45A] hover:underline cursor-pointer whitespace-nowrap"
                    >
                      <span>{tx.invoiceNumber}</span>
                      <ExternalLink size={11} />
                    </button>
                  ) : (
                    <span className="font-mono text-[#C7A45A]">{tx.invoiceNumber}</span>
                  )}
                </td>
                <td className="py-3 px-4 whitespace-nowrap">{renderStatus(tx.status)}</td>
                {showReconciliation && (
                  <td className="py-3 px-4 whitespace-nowrap">
                    {renderReconciliationBadge(tx.reconciliationStatus)}
                  </td>
                )}
                <td className="py-3 px-4 text-slate-300 whitespace-nowrap">{tx.paymentMethod}</td>
                <td className="py-3 px-4 font-mono text-[11px] text-slate-400 tabular-nums">
                  {tx.transactionReference || tx.paymentCode}
                </td>
                <td className="py-3 px-4 text-right font-mono font-bold text-white tabular-nums whitespace-nowrap">
                  {formatCurrency(tx.amount, tx.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filtered.length === 0 && (
        <div className="p-8 text-center text-xs text-slate-400">
          {transactions.length === 0
            ? 'No payment transactions recorded yet. Completed invoice settlements will appear here.'
            : 'No transactions match your current filter.'}
        </div>
      )}
    </div>
  );
};

export default PaymentHistoryTable;
