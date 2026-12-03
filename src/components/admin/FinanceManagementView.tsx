import React, { useState } from 'react';
import { useCrm, formatCurrency, convertToINR } from '../../context/CrmContext';
import { CurrencyCode, Expense, ExpenseCategory, Invoice, InvoiceStatus, PaymentRecord } from '../../types/crm';
import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  Download,
  FileSpreadsheet,
  FileText,
  Plus,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import { PaymentCheckout } from './PaymentCheckout';
import { PaymentHistoryTable, PaymentHistoryRow } from './PaymentHistoryTable';
import { apiFetch } from '../../lib/api';

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Employee Salaries',
  'Software Subscriptions',
  'Marketing Expenses',
  'Advertising',
  'Office Rent',
  'Internet & Utilities',
  'Travel Expenses',
  'Client Acquisition Costs',
  'Professional Fees',
  'Equipment Purchases',
  'Taxes',
  'Miscellaneous Expenses',
];

export const FinanceManagementView: React.FC = () => {
  const {
    invoices,
    expenses,
    payments,
    clients,
    totalRevenueINR,
    totalExpensesINR,
    netProfitINR,
    outstandingPaymentsINR,
    addInvoice,
    updateInvoice,
    addExpense,
    deleteExpense,
    recordPayment,
  } = useCrm();

  const [activeTab, setActiveTab] = useState<'overview' | 'invoices' | 'expenses' | 'payments' | 'reports'>('overview');
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedInvoiceForPrint, setSelectedInvoiceForPrint] = useState<Invoice | null>(null);
  const [razorpayInvoice, setRazorpayInvoice] = useState<Invoice | null>(null);
  const [serverPayments, setServerPayments] = useState<PaymentHistoryRow[]>([]);
  const [serverInvoices, setServerInvoices] = useState<any[]>([]);
  const [serverClients, setServerClients] = useState<any[]>([]);
  const [serverFeedback, setServerFeedback] = useState<string | null>(null);

  const loadServerFinance = async () => {
    const [payRes, invRes, cliRes] = await Promise.all([
      apiFetch<{ payments: any[] }>('/api/admin/payments'),
      apiFetch<{ invoices: any[] }>('/api/admin/invoices'),
      apiFetch<{ clients: any[] }>('/api/admin/clients'),
    ]);
    if (payRes.ok && Array.isArray(payRes.data?.payments)) {
      setServerPayments(
        payRes.data.payments.map((p: any) => ({
          id: p.id,
          paymentCode: p.razorpay_payment_id || p.id.slice(0, 12),
          paymentDate: (p.paid_at || p.created_at || '').slice(0, 10),
          clientName: p.company_name || p.client_id,
          invoiceId: p.invoice_id,
          invoiceNumber: p.invoice_number || p.invoice_id,
          amount: Number(p.amount || 0),
          currency: (p.currency || 'INR') as CurrencyCode,
          paymentMethod: p.payment_method || 'Razorpay',
          transactionReference: p.razorpay_payment_id || p.razorpay_order_id || '',
          status: p.status,
          reconciliationStatus: p.reconciliation_status,
          invoiceStatus: p.invoice_status,
          orderNumber: p.order_number,
        }))
      );
    }
    if (invRes.ok && Array.isArray(invRes.data?.invoices)) {
      setServerInvoices(invRes.data.invoices);
    }
    if (cliRes.ok && Array.isArray(cliRes.data?.clients)) {
      setServerClients(cliRes.data.clients);
    }
  };

  React.useEffect(() => {
    loadServerFinance();
  }, [activeTab]);

  const handleOpenInvoiceFromHistory = (invoiceIdOrNumber: string) => {
    const crmMatch = invoices.find(
      (i) => i.id === invoiceIdOrNumber || i.invoiceNumber === invoiceIdOrNumber
    );
    if (crmMatch) {
      setSelectedInvoiceForPrint(crmMatch);
      return;
    }
    const srvMatch = serverInvoices.find(
      (i) => i.id === invoiceIdOrNumber || i.invoice_number === invoiceIdOrNumber
    );
    if (srvMatch) {
      const parsedItems = JSON.parse(srvMatch.items_json || '[]');
      setSelectedInvoiceForPrint({
        id: srvMatch.id,
        invoiceNumber: srvMatch.invoice_number,
        clientId: srvMatch.client_id,
        clientName: srvMatch.company_name || srvMatch.client_name,
        clientEmail: srvMatch.client_email,
        clientCountry: 'India',
        clientAddress: srvMatch.client_address,
        currency: (srvMatch.currency || 'INR') as CurrencyCode,
        issueDate: (srvMatch.created_at || '').slice(0, 10),
        dueDate: (srvMatch.due_date || '').slice(0, 10),
        items: parsedItems.map((it: any, idx: number) => ({
          id: `srv-item-${idx}`,
          description: it.description,
          quantity: Number(it.quantity || 1),
          unitPrice: Number(it.unitPrice || 0),
          amount: Number(it.amount || 0),
        })),
        subtotal: Number(srvMatch.subtotal || 0),
        taxRate: 18,
        taxAmount: Number(srvMatch.gst_amount || 0),
        discount: Number(srvMatch.discount || 0),
        totalAmount: Number(srvMatch.total_amount || 0),
        paidAmount: Number(srvMatch.paid_amount || 0),
        paymentTerms: 'Official Atlas Invoice',
        bankDetails: 'HDFC Bank Ltd · IFSC: HDFC0001202 · SWIFT: HDFCINBBXXX',
        status: srvMatch.status,
        notes: srvMatch.notes,
        createdAt: srvMatch.created_at,
      });
    }
  };

  // New Invoice Form
  const [invoiceForm, setInvoiceForm] = useState({
    clientId: '',
    clientName: '',
    clientEmail: '',
    clientCountry: 'India',
    clientAddress: '',
    currency: 'INR' as CurrencyCode,
    issueDate: new Date().toISOString().slice(0, 10),
    dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    itemDescription: 'Business Growth Strategy Advisory Sprint (Phase 1)',
    quantity: 1,
    unitPrice: 150000,
    taxRate: 18,
    discount: 0,
    paymentTerms: 'Due in 15 days upon milestone completion',
    bankDetails: 'HDFC Bank · A/C: 50200088921102 · IFSC: HDFC0001202 · SWIFT: HDFCINBB',
    status: 'Sent' as InvoiceStatus,
    notes: 'Thank you for partnering with Atlas Consultants.',
  });

  // New Expense Form
  const [expenseForm, setExpenseForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    category: 'Software Subscriptions' as ExpenseCategory,
    description: 'Enterprise Cloud Hosting & Analytics',
    vendor: 'Google Cloud Platform',
    amount: 12500,
    currency: 'INR' as CurrencyCode,
    paymentMethod: 'Corporate Credit Card',
    status: 'Paid' as 'Paid' | 'Pending',
  });

  // Record Payment Form
  const [paymentForm, setPaymentForm] = useState({
    invoiceNumber: '',
    amount: 0,
    currency: 'INR' as CurrencyCode,
    paymentDate: new Date().toISOString().slice(0, 10),
    paymentMethod: 'Bank Transfer' as PaymentRecord['paymentMethod'],
    transactionReference: 'NEFT-8821903',
  });

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const subtotal = invoiceForm.quantity * invoiceForm.unitPrice;
    const taxAmount = Math.round((subtotal * invoiceForm.taxRate) / 100);
    const totalAmount = subtotal + taxAmount - invoiceForm.discount;

    if (invoiceForm.clientId) {
      const srvRes = await apiFetch<{ invoice: any }>('/api/admin/invoices', {
        method: 'POST',
        body: JSON.stringify({
          clientId: invoiceForm.clientId,
          items: [
            {
              description: invoiceForm.itemDescription,
              quantity: invoiceForm.quantity,
              unitPrice: invoiceForm.unitPrice,
              amount: subtotal,
            },
          ],
          discount: invoiceForm.discount,
          gstRate: invoiceForm.taxRate,
          currency: invoiceForm.currency,
          dueDate: invoiceForm.dueDate,
          status: invoiceForm.status.toUpperCase(),
          notes: invoiceForm.notes,
        }),
      });
      if (srvRes.ok) {
        setServerFeedback(`Backend invoice ${srvRes.data?.invoice?.invoice_number} created and dispatched to client portal.`);
        loadServerFinance();
      }
    }

    addInvoice({
      clientId: invoiceForm.clientId || 'direct_client',
      clientName: invoiceForm.clientName || 'Commercial Partner',
      clientEmail: invoiceForm.clientEmail || 'accounts@client.com',
      clientCountry: invoiceForm.clientCountry,
      clientAddress: invoiceForm.clientAddress,
      currency: invoiceForm.currency,
      issueDate: invoiceForm.issueDate,
      dueDate: invoiceForm.dueDate,
      items: [
        {
          id: 'item-1',
          description: invoiceForm.itemDescription,
          quantity: invoiceForm.quantity,
          unitPrice: invoiceForm.unitPrice,
          amount: subtotal,
        },
      ],
      subtotal,
      taxRate: invoiceForm.taxRate,
      taxAmount,
      discount: invoiceForm.discount,
      totalAmount,
      paidAmount: 0,
      paymentTerms: invoiceForm.paymentTerms,
      bankDetails: invoiceForm.bankDetails,
      status: invoiceForm.status,
      notes: invoiceForm.notes,
    });

    setInvoiceModalOpen(false);
  };

  const handleSendInvoiceReminder = async (invoiceId: string, invoiceNumber: string) => {
    const res = await apiFetch(`/api/admin/invoices/${invoiceId}/remind`, { method: 'POST' });
    setServerFeedback(
      res.ok ? `Payment reminder emailed for ${invoiceNumber}.` : res.error || 'Failed to send reminder.'
    );
  };

  const handleRefundPayment = async (paymentId: string, amount: number) => {
    const res = await apiFetch(`/api/admin/payments/${paymentId}/refund`, {
      method: 'POST',
      body: JSON.stringify({ amount }),
    });
    if (res.ok) {
      setServerFeedback('Refund processed and logged.');
      loadServerFinance();
    } else {
      setServerFeedback(res.error || 'Refund failed.');
    }
  };

  const handleCreateExpense = (e: React.FormEvent) => {
    e.preventDefault();
    addExpense(expenseForm);
    setExpenseModalOpen(false);
  };

  const handleRecordPaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const inv = invoices.find((i) => i.invoiceNumber === paymentForm.invoiceNumber);

    recordPayment({
      clientId: inv ? inv.clientId : 'client',
      clientName: inv ? inv.clientName : 'Client Direct',
      invoiceId: inv ? inv.id : 'inv',
      invoiceNumber: paymentForm.invoiceNumber,
      paymentDate: paymentForm.paymentDate,
      amount: Number(paymentForm.amount),
      currency: paymentForm.currency,
      paymentMethod: paymentForm.paymentMethod,
      transactionReference: paymentForm.transactionReference,
      status: 'Confirmed',
    });

    setPaymentModalOpen(false);
  };

  const exportFinancialsCSV = () => {
    const lines = [
      'Category,Metric,Amount (INR)',
      `Financial Overview,Total Collected Revenue,${totalRevenueINR}`,
      `Financial Overview,Total Operating Expenses,${totalExpensesINR}`,
      `Financial Overview,Net Profit,${netProfitINR}`,
      `Financial Overview,Outstanding Invoices (A/R),${outstandingPaymentsINR}`,
      '',
      'INVOICES RECORD',
      'Invoice #,Client,Currency,Total,Paid,Status,Issue Date,Due Date',
      ...invoices.map((i) => `"${i.invoiceNumber}","${i.clientName}","${i.currency}",${i.totalAmount},${i.paidAmount},"${i.status}","${i.issueDate}","${i.dueDate}"`),
      '',
      'EXPENSES RECORD',
      'Date,Category,Description,Vendor,Amount,Currency,Status',
      ...expenses.map((e) => `"${e.date}","${e.category}","${e.description}","${e.vendor}",${e.amount},"${e.currency}","${e.status}"`),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `atlas_financial_report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Title & Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#303744]">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] mb-1">
            FINANCIAL TREASURY & INVOICING
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Financial Management
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Revenues, expenses, cash flow, multi-currency invoicing, and real-time P&L reporting.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={exportFinancialsCSV}
            className="flex items-center gap-1.5 px-3 py-2 text-xs bg-[#171A20] hover:bg-[#303744] text-slate-300 border border-[#303744] rounded-lg transition-colors cursor-pointer"
          >
            <Download size={13} />
            <span>Export Financial CSV</span>
          </button>
          <button
            onClick={() => setExpenseModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 border border-rose-800 rounded-lg transition-colors cursor-pointer"
          >
            <Plus size={13} />
            <span>Record Expense</span>
          </button>
          <button
            onClick={() => setInvoiceModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] rounded-lg transition-colors cursor-pointer"
          >
            <Plus size={14} />
            <span>Create Invoice</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 p-1 bg-[#171A20] border border-[#303744] rounded-lg overflow-x-auto text-xs">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'overview' ? 'bg-[#123B73] text-white font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          Financial Overview
        </button>
        <button
          onClick={() => setActiveTab('invoices')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'invoices' ? 'bg-[#123B73] text-white font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          Invoices ({invoices.length + serverInvoices.length})
        </button>
        <button
          onClick={() => setActiveTab('expenses')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'expenses' ? 'bg-[#123B73] text-white font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          Expenses ({expenses.length})
        </button>
        <button
          onClick={() => setActiveTab('payments')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'payments' ? 'bg-[#123B73] text-white font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          Payment History ({payments.length + serverPayments.length})
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'reports' ? 'bg-[#123B73] text-white font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          Profit & Loss Statement
        </button>
      </div>

      {/* TAB 1: FINANCIAL OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-[#171A20] border border-[#303744] p-5 rounded-xl">
              <span className="text-[11px] font-mono uppercase text-slate-400 block mb-1">
                Total Revenue
              </span>
              <div className="text-2xl font-bold font-mono text-emerald-400">
                {formatCurrency(totalRevenueINR, 'INR')}
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">Confirmed collected funds</span>
            </div>

            <div className="bg-[#171A20] border border-[#303744] p-5 rounded-xl">
              <span className="text-[11px] font-mono uppercase text-slate-400 block mb-1">
                Total Expenses
              </span>
              <div className="text-2xl font-bold font-mono text-rose-400">
                {formatCurrency(totalExpensesINR, 'INR')}
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">Recorded disbursements</span>
            </div>

            <div className="bg-[#171A20] border border-[#303744] p-5 rounded-xl">
              <span className="text-[11px] font-mono uppercase text-slate-400 block mb-1">
                Net Operating Profit
              </span>
              <div
                className={`text-2xl font-bold font-mono ${
                  netProfitINR >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {formatCurrency(netProfitINR, 'INR')}
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">Bottom line profitability</span>
            </div>

            <div className="bg-[#171A20] border border-[#303744] p-5 rounded-xl">
              <span className="text-[11px] font-mono uppercase text-slate-400 block mb-1">
                Accounts Receivable
              </span>
              <div className="text-2xl font-bold font-mono text-amber-300">
                {formatCurrency(outstandingPaymentsINR, 'INR')}
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">Pending client invoices</span>
            </div>
          </div>

          {/* Activity note */}
          {invoices.length === 0 && expenses.length === 0 && payments.length === 0 && (
            <div className="p-8 bg-[#171A20] border border-[#303744] rounded-xl text-center space-y-2">
              <div className="text-sm font-semibold text-white">No Financial Transactions Yet</div>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Atlas Consultants is a new business. As client engagements are billed and operating expenses recorded, your financial statements and balances will update dynamically.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: INVOICES */}
      {activeTab === 'invoices' && (
        <div className="bg-[#171A20] border border-[#303744] rounded-xl overflow-hidden shadow-2xl space-y-4">
          <div className="p-4 border-b border-[#303744] flex items-center justify-between">
            <h3 className="text-sm font-bold text-white font-heading">
              Commercial Invoices ({invoices.length})
            </h3>
            <button
              onClick={() => setInvoiceModalOpen(true)}
              className="px-3 py-1.5 text-xs font-semibold bg-[#C7A45A] text-[#08090C] rounded cursor-pointer"
            >
              + Create Invoice
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#08090C] border-b border-[#303744] text-[10px] font-mono uppercase text-slate-400">
                <tr>
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4">Issue / Due Date</th>
                  <th className="py-3 px-4 text-right">Total Amount</th>
                  <th className="py-3 px-4 text-right">Paid Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#303744]/40">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#08090C]/50 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-[#C7A45A]">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-white">{inv.clientName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{inv.clientEmail}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-300 font-mono">
                      <div>Issued: {inv.issueDate}</div>
                      <div className="text-slate-400 text-[10px]">Due: {inv.dueDate}</div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-white text-sm">
                      {formatCurrency(inv.totalAmount, inv.currency)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-emerald-400">
                      {formatCurrency(inv.paidAmount || 0, inv.currency)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase ${
                          inv.status === 'Paid'
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                            : inv.status === 'Partially Paid'
                            ? 'bg-blue-950 text-blue-300 border border-blue-800'
                            : 'bg-amber-950 text-amber-300 border border-amber-800'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {inv.status !== 'Paid' && inv.status !== 'Cancelled' && (
                          <>
                            <button
                              onClick={() => setRazorpayInvoice(inv)}
                              className="px-2 py-1 text-[10px] font-semibold bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] rounded flex items-center gap-1 cursor-pointer"
                              title="Settle Invoice via Razorpay Standard Checkout"
                            >
                              <CreditCard size={11} />
                              <span>Pay Razorpay</span>
                            </button>
                            <button
                              onClick={() => {
                                setPaymentForm({
                                  invoiceNumber: inv.invoiceNumber,
                                  amount: inv.totalAmount - (inv.paidAmount || 0),
                                  currency: inv.currency,
                                  paymentDate: new Date().toISOString().slice(0, 10),
                                  paymentMethod: 'Bank Transfer',
                                  transactionReference: 'TXN-' + Math.floor(100000 + Math.random() * 900000),
                                });
                                setPaymentModalOpen(true);
                              }}
                              className="px-2 py-1 text-[10px] font-semibold bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200 rounded cursor-pointer"
                            >
                              Record Payment
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => setSelectedInvoiceForPrint(inv)}
                          className="p-1.5 text-slate-300 hover:text-white bg-[#08090C] rounded border border-[#303744]"
                          title="View / Print Branded Invoice PDF"
                        >
                          <Printer size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {invoices.length === 0 && serverInvoices.length === 0 && (
            <div className="p-8 text-center text-xs text-slate-400">
              No invoices created. Click "+ Create Invoice" to issue a client invoice.
            </div>
          )}

          {serverInvoices.length > 0 && (
            <div className="border-t border-[#303744] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-xs font-mono uppercase text-[#C7A45A]">
                  Client Portal & Checkout Invoices ({serverInvoices.length})
                </div>
                {serverFeedback && (
                  <span className="text-xs text-emerald-400 font-mono">{serverFeedback}</span>
                )}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#08090C] border-b border-[#303744] text-[10px] font-mono uppercase text-slate-400">
                    <tr>
                      <th className="py-2.5 px-3">Invoice #</th>
                      <th className="py-2.5 px-3">Client</th>
                      <th className="py-2.5 px-3">Due</th>
                      <th className="py-2.5 px-3 text-right">Total</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#303744]/40">
                    {serverInvoices.map((si) => (
                      <tr key={si.id}>
                        <td className="py-2.5 px-3 font-mono font-bold text-[#C7A45A]">{si.invoice_number}</td>
                        <td className="py-2.5 px-3 text-white">{si.company_name || si.client_name}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-400 tabular-nums">{si.due_date}</td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-white font-semibold">
                          {si.currency} {Number(si.total_amount).toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px]">{si.status}</td>
                        <td className="py-2.5 px-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {si.status !== 'PAID' && si.status !== 'REFUNDED' && (
                              <button
                                type="button"
                                onClick={() => handleSendInvoiceReminder(si.id, si.invoice_number)}
                                className="px-2 py-1 text-[10px] bg-[#08090C] border border-[#303744] text-amber-300 rounded cursor-pointer"
                              >
                                Send Reminder
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleOpenInvoiceFromHistory(si.invoice_number)}
                              className="px-2 py-1 text-[10px] bg-[#08090C] border border-[#303744] text-slate-200 rounded cursor-pointer"
                            >
                              PDF
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: EXPENSES */}
      {activeTab === 'expenses' && (
        <div className="bg-[#171A20] border border-[#303744] rounded-xl overflow-hidden shadow-2xl space-y-4">
          <div className="p-4 border-b border-[#303744] flex items-center justify-between">
            <h3 className="text-sm font-bold text-white font-heading">
              Recorded Operating Expenses ({expenses.length})
            </h3>
            <button
              onClick={() => setExpenseModalOpen(true)}
              className="px-3 py-1.5 text-xs font-semibold bg-rose-900/60 hover:bg-rose-800 text-rose-200 border border-rose-800 rounded cursor-pointer"
            >
              + Record Expense
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#08090C] border-b border-[#303744] text-[10px] font-mono uppercase text-slate-400">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Vendor</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#303744]/40">
                {expenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-[#08090C]/50 transition-colors">
                    <td className="py-3 px-4 font-mono text-slate-300">{exp.date}</td>
                    <td className="py-3 px-4 text-slate-200">{exp.category}</td>
                    <td className="py-3 px-4 text-white font-medium">{exp.description}</td>
                    <td className="py-3 px-4 text-slate-400">{exp.vendor}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-rose-400 text-sm">
                      {formatCurrency(exp.amount, exp.currency)}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 font-mono">
                        {exp.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => deleteExpense(exp.id)}
                        className="p-1 text-slate-400 hover:text-rose-400"
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {expenses.length === 0 && (
            <div className="p-8 text-center text-xs text-slate-400">
              No expenses recorded yet. Click "+ Record Expense" to log operational costs.
            </div>
          )}
        </div>
      )}

      {/* TAB 4: PAYMENT HISTORY */}
      {activeTab === 'payments' && (
        <div className="space-y-4">
          {serverFeedback && (
            <div className="p-3 bg-[#171A20] border border-[#C7A45A]/40 rounded-lg text-xs text-emerald-300">
              {serverFeedback}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              {
                label: 'Matched',
                count: serverPayments.filter((p) => p.reconciliationStatus === 'MATCHED').length,
                cls: 'text-emerald-400 border-emerald-800/50',
              },
              {
                label: 'Pending',
                count: serverPayments.filter((p) => p.reconciliationStatus === 'PENDING').length,
                cls: 'text-amber-300 border-amber-800/50',
              },
              {
                label: 'Requires Review',
                count: serverPayments.filter((p) => p.reconciliationStatus === 'REQUIRES_REVIEW').length,
                cls: 'text-amber-400 border-amber-700/60',
              },
              {
                label: 'Failed',
                count: serverPayments.filter((p) => p.reconciliationStatus === 'FAILED').length,
                cls: 'text-rose-400 border-rose-800/50',
              },
              {
                label: 'Refunded',
                count: serverPayments.filter((p) => p.reconciliationStatus === 'REFUNDED').length,
                cls: 'text-sky-400 border-sky-800/50',
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className={`bg-[#171A20] border ${stat.cls} rounded-lg px-4 py-3 flex items-center justify-between`}
              >
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  {stat.label}
                </span>
                <span className={`font-mono text-base font-bold tabular-nums ${stat.cls.split(' ')[0]}`}>
                  {stat.count}
                </span>
              </div>
            ))}
          </div>

          <PaymentHistoryTable
            title="Payment History & Transaction Ledger"
            subtitle="Confirmed CRM settlements and server-verified Razorpay transactions with linked invoice access."
            transactions={[
              ...serverPayments,
              ...payments.map((p) => ({
                id: p.id,
                paymentCode: p.paymentCode,
                paymentDate: p.paymentDate,
                clientName: p.clientName,
                invoiceId: p.invoiceId,
                invoiceNumber: p.invoiceNumber,
                amount: p.amount,
                currency: p.currency,
                paymentMethod: p.paymentMethod,
                transactionReference: p.transactionReference,
                status: p.status,
                reconciliationStatus: 'MATCHED',
              })),
            ]}
            onSelectInvoice={handleOpenInvoiceFromHistory}
          />
          {serverPayments.some((p) => p.status === 'CAPTURED') && (
            <div className="bg-[#171A20] border border-[#303744] rounded-xl p-4 space-y-2 text-xs">
              <div className="font-mono text-[10px] uppercase text-[#C7A45A]">
                Razorpay Captured Transactions — Refund Control
              </div>
              {serverPayments
                .filter((p) => p.status === 'CAPTURED')
                .map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-2.5 bg-[#08090C] border border-[#303744] rounded"
                  >
                    <div className="font-mono">
                      <span className="text-white">{p.paymentCode}</span> ·{' '}
                      <span className="text-slate-400">{p.invoiceNumber}</span> ·{' '}
                      <span className="text-emerald-400">
                        {p.currency} {Number(p.amount).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRefundPayment(p.id, Number(p.amount))}
                      className="px-2.5 py-1 text-[11px] bg-rose-950/40 border border-rose-800/60 text-rose-300 rounded cursor-pointer"
                    >
                      Issue Refund
                    </button>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: PROFIT & LOSS STATEMENT */}
      {activeTab === 'reports' && (
        <div className="bg-[#171A20] border border-[#303744] rounded-xl p-8 max-w-3xl mx-auto space-y-6 shadow-2xl">
          <div className="border-b border-[#303744] pb-4 flex justify-between items-center">
            <div>
              <div className="text-xs font-mono text-[#C7A45A] uppercase">ATLAS CONSULTANTS · FINANCIAL TREASURY</div>
              <h2 className="text-2xl font-bold text-white font-heading">
                Profit & Loss Statement (Consolidated INR)
              </h2>
            </div>
            <button
              onClick={exportFinancialsCSV}
              className="px-3 py-1.5 text-xs bg-[#08090C] hover:bg-[#303744] text-slate-200 border border-[#303744] rounded flex items-center gap-1.5"
            >
              <Download size={13} />
              <span>Export CSV</span>
            </button>
          </div>

          {/* Statement Table */}
          <div className="space-y-3 text-xs">
            <div className="flex justify-between font-bold text-sm text-emerald-400 py-2 border-b border-[#303744]/40">
              <span>Gross Collected Consulting Revenue</span>
              <span className="font-mono">{formatCurrency(totalRevenueINR, 'INR')}</span>
            </div>

            <div className="pt-2 text-slate-400 font-mono text-[11px] uppercase">
              Operating Expenses Breakdown:
            </div>

            {EXPENSE_CATEGORIES.map((cat) => {
              const catExpenses = expenses
                .filter((e) => e.category === cat && e.status === 'Paid')
                .reduce((sum, e) => sum + convertToINR(e.amount, e.currency), 0);

              if (catExpenses === 0) return null;

              return (
                <div key={cat} className="flex justify-between text-slate-300 py-1 pl-4 border-l border-[#303744]">
                  <span>{cat}</span>
                  <span className="font-mono text-rose-300">{formatCurrency(catExpenses, 'INR')}</span>
                </div>
              );
            })}

            <div className="flex justify-between font-bold text-sm text-rose-400 py-2 border-t border-b border-[#303744]/40">
              <span>Total Operating Expenses</span>
              <span className="font-mono">{formatCurrency(totalExpensesINR, 'INR')}</span>
            </div>

            <div className="flex justify-between font-extrabold text-base pt-3 border-t-2 border-[#C7A45A]">
              <span className="text-white">Net Operating Profit</span>
              <span className={`font-mono ${netProfitINR >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {formatCurrency(netProfitINR, 'INR')}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Create Invoice Modal */}
      {invoiceModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-xl w-full p-6 sm:p-8 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setInvoiceModalOpen(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white"
            >
              <X size={18} />
            </button>

            <h2 className="text-xl font-bold text-white font-heading mb-1">
              Issue Client Invoice
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Generate a professional branded invoice for domestic or international clients.
            </p>

            <form onSubmit={handleCreateInvoice} className="space-y-4 text-xs">
              {serverClients.length > 0 && (
                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Select Portal Client (syncs directly to Client Portal)
                  </label>
                  <select
                    value={invoiceForm.clientId}
                    onChange={(e) => {
                      const chosen = serverClients.find((sc) => sc.id === e.target.value);
                      if (chosen) {
                        setInvoiceForm({
                          ...invoiceForm,
                          clientId: chosen.id,
                          clientName: chosen.company_name,
                          clientEmail: chosen.email,
                          clientCountry: chosen.country || 'India',
                          currency: (chosen.currency || 'INR') as CurrencyCode,
                        });
                      } else {
                        setInvoiceForm({ ...invoiceForm, clientId: '' });
                      }
                    }}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  >
                    <option value="">-- Optional: Manual / Offline Client --</option>
                    {serverClients.map((sc) => (
                      <option key={sc.id} value={sc.id}>
                        {sc.company_name} ({sc.client_code}) — {sc.email}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Client Name *</label>
                  <input
                    type="text"
                    required
                    value={invoiceForm.clientName}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, clientName: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Billing Email *</label>
                  <input
                    type="email"
                    required
                    value={invoiceForm.clientEmail}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, clientEmail: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Currency</label>
                  <select
                    value={invoiceForm.currency}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, currency: e.target.value as CurrencyCode })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="AED">AED (د.إ)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="CAD">CAD ($)</option>
                    <option value="AUD">AUD ($)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Tax Rate (%)</label>
                  <input
                    type="number"
                    value={invoiceForm.taxRate}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, taxRate: Number(e.target.value) })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Due Date</label>
                  <input
                    type="date"
                    value={invoiceForm.dueDate}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, dueDate: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Line Item Description</label>
                <input
                  type="text"
                  required
                  value={invoiceForm.itemDescription}
                  onChange={(e) => setInvoiceForm({ ...invoiceForm, itemDescription: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Amount</label>
                  <input
                    type="number"
                    required
                    value={invoiceForm.unitPrice}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, unitPrice: Number(e.target.value) })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Initial Status</label>
                  <select
                    value={invoiceForm.status}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, status: e.target.value as InvoiceStatus })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  >
                    <option value="Sent">Sent to Client</option>
                    <option value="Draft">Draft</option>
                    <option value="Paid">Mark as Paid</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-[#303744]">
                <button
                  type="button"
                  onClick={() => setInvoiceModalOpen(false)}
                  className="px-4 py-2 bg-[#08090C] border border-[#303744] text-slate-300 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#C7A45A] text-[#08090C] font-semibold uppercase tracking-wider rounded-lg hover:bg-[#d5b367]"
                >
                  Generate Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Expense Modal */}
      {expenseModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setExpenseModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X size={18} />
            </button>

            <h2 className="text-xl font-bold text-white font-heading mb-1">
              Record Business Expense
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Track operational overhead, software tools, or marketing costs.
            </p>

            <form onSubmit={handleCreateExpense} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Category *</label>
                <select
                  value={expenseForm.category}
                  onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value as ExpenseCategory })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                >
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Description *</label>
                <input
                  type="text"
                  required
                  value={expenseForm.description}
                  onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Vendor / Payee</label>
                  <input
                    type="text"
                    value={expenseForm.vendor}
                    onChange={(e) => setExpenseForm({ ...expenseForm, vendor: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Amount *</label>
                  <input
                    type="number"
                    required
                    value={expenseForm.amount}
                    onChange={(e) => setExpenseForm({ ...expenseForm, amount: Number(e.target.value) })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-[#303744]">
                <button
                  type="button"
                  onClick={() => setExpenseModalOpen(false)}
                  className="px-4 py-2 bg-[#08090C] border border-[#303744] text-slate-300 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-900/60 hover:bg-rose-800 text-rose-200 border border-rose-800 font-semibold uppercase tracking-wider rounded-lg"
                >
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      {paymentModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setPaymentModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X size={18} />
            </button>

            <h2 className="text-xl font-bold text-white font-heading mb-1">
              Record Client Payment
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Confirm bank settlement for Invoice {paymentForm.invoiceNumber}.
            </p>

            <form onSubmit={handleRecordPaymentSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Payment Amount ({paymentForm.currency}) *</label>
                <input
                  type="number"
                  required
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm({ ...paymentForm, amount: Number(e.target.value) })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono text-base"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Payment Method</label>
                <select
                  value={paymentForm.paymentMethod}
                  onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value as any })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                >
                  <option value="Bank Transfer">NEFT / RTGS Bank Transfer</option>
                  <option value="Wire / SWIFT">International Wire / SWIFT</option>
                  <option value="UPI">UPI Payment</option>
                  <option value="Credit Card">Corporate Credit Card</option>
                  <option value="Stripe / PayPal">Stripe / International Gateway</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Transaction Reference</label>
                <input
                  type="text"
                  value={paymentForm.transactionReference}
                  onChange={(e) => setPaymentForm({ ...paymentForm, transactionReference: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-[#303744]">
                <button
                  type="button"
                  onClick={() => setPaymentModalOpen(false)}
                  className="px-4 py-2 bg-[#08090C] border border-[#303744] text-slate-300 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-semibold uppercase tracking-wider rounded-lg"
                >
                  Confirm & Post to Revenue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Branded PDF-Style Invoice View */}
      {selectedInvoiceForPrint && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white text-[#08090C] rounded-xl max-w-3xl w-full p-8 sm:p-12 shadow-2xl relative my-8 max-h-[92vh] overflow-y-auto">
            {/* Action Bar */}
            <div className="flex justify-between items-center pb-6 border-b border-slate-200 mb-8 print:hidden">
              <span className="text-xs font-mono font-bold text-slate-500 uppercase tracking-widest">
                OFFICIAL CLIENT INVOICE // ATLAS CONSULTANTS
              </span>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[#08090C] text-white text-xs rounded hover:bg-slate-800 cursor-pointer"
                >
                  <Printer size={13} />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  onClick={() => setSelectedInvoiceForPrint(null)}
                  className="p-1.5 text-slate-500 hover:text-black rounded"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Invoice Header */}
            <div className="flex justify-between items-start mb-8">
              <div>
                <div className="text-2xl font-extrabold font-heading tracking-widest text-[#08090C]">
                  ATLAS
                </div>
                <div className="text-[10px] uppercase tracking-[0.25em] font-semibold text-slate-500">
                  CONSULTANTS
                </div>
                <p className="text-xs text-slate-500 mt-2 leading-tight">
                  Strategy · Creativity · Transformation<br />
                  Global Practice HQ · Mumbai & New York
                </p>
              </div>

              <div className="text-right">
                <div className="text-2xl font-bold font-mono text-[#08090C]">
                  {selectedInvoiceForPrint.invoiceNumber}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Issue Date: {selectedInvoiceForPrint.issueDate}<br />
                  Due Date: {selectedInvoiceForPrint.dueDate}
                </div>
              </div>
            </div>

            {/* Bill To */}
            <div className="mb-8 p-4 bg-slate-50 rounded border border-slate-200 text-xs">
              <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
                Billed To Client:
              </span>
              <div className="text-base font-bold text-slate-900">{selectedInvoiceForPrint.clientName}</div>
              <div className="text-slate-600">{selectedInvoiceForPrint.clientEmail}</div>
              <div className="text-slate-600">{selectedInvoiceForPrint.clientCountry}</div>
            </div>

            {/* Table */}
            <table className="w-full text-left text-xs mb-8">
              <thead className="border-b-2 border-slate-900 text-[10px] uppercase font-mono text-slate-500">
                <tr>
                  <th className="py-2">Description</th>
                  <th className="py-2 w-16 text-center">Qty</th>
                  <th className="py-2 w-28 text-right">Rate</th>
                  <th className="py-2 w-28 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {selectedInvoiceForPrint.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-3 font-medium text-slate-800">{item.description}</td>
                    <td className="py-3 text-center">{item.quantity}</td>
                    <td className="py-3 text-right font-mono">{formatCurrency(item.unitPrice, selectedInvoiceForPrint.currency)}</td>
                    <td className="py-3 text-right font-mono font-bold">{formatCurrency(item.amount, selectedInvoiceForPrint.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div className="border-t border-slate-300 pt-4 flex justify-end mb-8">
              <div className="w-64 space-y-1.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-mono font-semibold">{formatCurrency(selectedInvoiceForPrint.subtotal, selectedInvoiceForPrint.currency)}</span>
                </div>
                {selectedInvoiceForPrint.taxAmount > 0 && (
                  <div className="flex justify-between">
                    <span>Tax ({selectedInvoiceForPrint.taxRate}%):</span>
                    <span className="font-mono">{formatCurrency(selectedInvoiceForPrint.taxAmount, selectedInvoiceForPrint.currency)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-900">
                  <span>Total Due:</span>
                  <span className="font-mono">{formatCurrency(selectedInvoiceForPrint.totalAmount, selectedInvoiceForPrint.currency)}</span>
                </div>
              </div>
            </div>

            {/* Bank details & instructions */}
            <div className="p-4 bg-slate-50 rounded border border-slate-200 text-xs text-slate-600 space-y-1">
              <div className="font-bold text-slate-900 uppercase text-[10px] font-mono">Remittance & Bank Instructions:</div>
              <div>{selectedInvoiceForPrint.bankDetails}</div>
              <div className="text-[11px] text-slate-500 mt-2">Terms: {selectedInvoiceForPrint.paymentTerms}</div>
            </div>
          </div>
        </div>
      )}

      {/* Razorpay Invoice Settlement Modal */}
      {razorpayInvoice && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-[#171A20] border border-[#303744] rounded-xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-3.5 bg-[#08090C] border-b border-[#303744]">
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#C7A45A]">
                Razorpay Standard Checkout
              </span>
              <button
                type="button"
                onClick={() => setRazorpayInvoice(null)}
                aria-label="Close checkout"
                className="p-1 text-slate-400 hover:text-white rounded transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <PaymentCheckout
              invoiceId={razorpayInvoice.id}
              className="border-0 rounded-none shadow-none"
            />
          </div>
        </div>
      )}
    </div>
  );
};
