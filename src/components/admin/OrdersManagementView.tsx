import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { InvoicePdfModal, PrintableInvoiceData } from '../InvoicePdfModal';
import { CheckCircle2, FileText, Mail, RefreshCw, RotateCcw, ShoppingBag, X } from 'lucide-react';

interface OrderRow {
  id: string;
  order_number: string;
  client_id: string;
  client_name: string;
  products_json: string;
  services_json: string;
  subtotal: number;
  discount: number;
  gst_amount: number;
  total_amount: number;
  currency: string;
  payment_status: string;
  order_status: string;
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  notes?: string;
  created_at: string;
}

interface PaymentRow {
  id: string;
  order_id?: string;
  invoice_id?: string;
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  status: string;
  payment_method?: string;
  amount: number;
}

export const OrdersManagementView: React.FC = () => {
  const { hasPermission } = useAuth();
  const canWrite = hasPermission('orders:write');
  const canRefund = hasPermission('refunds:write');

  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderRow | null>(null);
  const [editStatus, setEditStatus] = useState('PENDING');
  const [editNotes, setEditNotes] = useState('');
  const [pdfInvoice, setPdfInvoice] = useState<PrintableInvoiceData | null>(null);

  const loadData = async () => {
    setLoading(true);
    const [ordRes, payRes, invRes] = await Promise.all([
      apiFetch<{ orders: OrderRow[] }>('/api/admin/orders'),
      apiFetch<{ payments: PaymentRow[] }>('/api/admin/payments'),
      apiFetch<{ invoices: any[] }>('/api/admin/invoices'),
    ]);
    if (ordRes.ok && ordRes.data?.orders) setOrders(ordRes.data.orders);
    if (payRes.ok && payRes.data?.payments) setPayments(payRes.data.payments);
    if (invRes.ok && invRes.data?.invoices) setInvoices(invRes.data.invoices);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const openOrderDetail = (o: OrderRow) => {
    setSelectedOrder(o);
    setEditStatus(o.order_status);
    setEditNotes(o.notes || '');
  };

  const updateOrderStatus = async (orderId: string, orderStatus: string, notes?: string) => {
    const res = await apiFetch<{ order: OrderRow }>(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      body: JSON.stringify({ orderStatus, notes }),
    });
    if (res.ok) {
      setFeedback(`Order ${res.data?.order?.order_number || ''} updated to ${orderStatus}.`);
      if (selectedOrder && res.data?.order) setSelectedOrder(res.data.order);
      loadData();
    } else {
      setFeedback(res.error || 'Failed to update order status.');
    }
  };

  const resendOrderEmail = async (orderId: string) => {
    const res = await apiFetch(`/api/admin/orders/${orderId}/resend-email`, { method: 'POST' });
    setFeedback(res.ok ? 'Order confirmation email re-dispatched.' : res.error || 'Failed to send email.');
  };

  const handleRefundOrder = async (order: OrderRow) => {
    const match = payments.find(
      (p) => (p.order_id === order.id || (order.razorpay_order_id && p.razorpay_order_id === order.razorpay_order_id)) && p.status === 'CAPTURED'
    );
    if (!match) {
      setFeedback('No CAPTURED payment record linked to this order for refund.');
      return;
    }
    const res = await apiFetch(`/api/admin/payments/${match.id}/refund`, {
      method: 'POST',
      body: JSON.stringify({ amount: match.amount }),
    });
    if (res.ok) {
      setFeedback(`Refund processed for order ${order.order_number}.`);
      loadData();
    } else {
      setFeedback(res.error || 'Refund failed.');
    }
  };

  const openLinkedInvoice = (order: OrderRow) => {
    const inv = invoices.find(
      (i) => i.order_id === order.id || (order.razorpay_order_id && i.razorpay_order_id === order.razorpay_order_id)
    );
    if (!inv) {
      setFeedback(`No invoice linked to ${order.order_number} yet.`);
      return;
    }
    const items = JSON.parse(inv.items_json || '[]');
    setPdfInvoice({
      invoiceNumber: inv.invoice_number,
      issueDate: inv.created_at || '',
      dueDate: inv.due_date || '',
      status: inv.status,
      clientName: inv.client_name,
      companyName: inv.company_name,
      clientEmail: inv.client_email,
      clientAddress: inv.client_address,
      gstin: inv.gstin,
      currency: inv.currency || 'INR',
      items: items.map((it: any) => ({
        description: it.description,
        quantity: Number(it.quantity || 1),
        unitPrice: Number(it.unitPrice || 0),
        discount: Number(it.discount || 0),
        gstPercent: it.gstPercent,
        gstAmount: it.gstAmount,
        amount: Number(it.amount || Number(it.quantity || 1) * Number(it.unitPrice || 0)),
      })),
      subtotal: Number(inv.subtotal || 0),
      discount: Number(inv.discount || 0),
      gstAmount: Number(inv.gst_amount || 0),
      totalAmount: Number(inv.total_amount || 0),
      paidAmount: Number(inv.paid_amount || 0),
      razorpayPaymentId: inv.razorpay_payment_id || '',
      paidAt: inv.paid_at || '',
      notes: inv.notes || '',
    });
  };

  const filtered = orders.filter((o) => statusFilter === 'ALL' || o.order_status === statusFilter);
  const selectedItems = selectedOrder
    ? [...JSON.parse(selectedOrder.services_json || '[]'), ...JSON.parse(selectedOrder.products_json || '[]')]
    : [];
  const selectedPayment = selectedOrder
    ? payments.find(
        (p) => p.order_id === selectedOrder.id || (selectedOrder.razorpay_order_id && p.razorpay_order_id === selectedOrder.razorpay_order_id)
      )
    : null;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#303744]">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] mb-1">
            COMMERCE & SERVICE ACTIVATION
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Client Orders & Fulfillment
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Orders placed via client checkout. Track payment capture, activate mandates, inspect invoices, or process refunds.
          </p>
        </div>

        <button
          onClick={loadData}
          className="flex items-center gap-1.5 px-3 py-2 text-xs bg-[#171A20] border border-[#303744] text-slate-300 rounded-lg cursor-pointer"
        >
          <RefreshCw size={13} />
          <span>Refresh Orders</span>
        </button>
      </div>

      {feedback && (
        <div className="p-3 bg-[#171A20] border border-[#C7A45A]/40 rounded-lg text-xs text-slate-200 flex justify-between items-center">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-white cursor-pointer">
            <X size={14} />
          </button>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-[#171A20] border border-[#303744] rounded-lg px-3 py-2 text-xs text-slate-200"
        >
          <option value="ALL">All Orders ({orders.length})</option>
          {['PENDING', 'PAYMENT_PENDING', 'PAID', 'PROCESSING', 'ACTIVE', 'COMPLETED', 'CANCELLED', 'REFUNDED'].map(
            (st) => (
              <option key={st} value={st}>
                {st}
              </option>
            )
          )}
        </select>
      </div>

      <div className="bg-[#171A20] border border-[#303744] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#08090C] border-b border-[#303744] text-[10px] font-mono uppercase text-slate-400">
              <tr>
                <th className="py-3 px-4">Order #</th>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4 text-right">Total Amount</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Order Status</th>
                <th className="py-3 px-4">Created</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#303744]/50">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400 font-mono">
                    Loading client orders...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <ShoppingBag size={28} className="mx-auto mb-2 text-slate-500" />
                    <div>No orders placed yet. Orders appear here when clients purchase services via /client/checkout.</div>
                  </td>
                </tr>
              ) : (
                filtered.map((o) => {
                  const items = [...JSON.parse(o.services_json || '[]'), ...JSON.parse(o.products_json || '[]')];
                  return (
                    <tr key={o.id} className="hover:bg-[#08090C]/40">
                      <td className="py-3 px-4 font-mono font-bold text-[#C7A45A]">{o.order_number}</td>
                      <td className="py-3 px-4 text-white font-semibold">{o.client_name}</td>
                      <td className="py-3 px-4 text-slate-300">
                        {items.map((it: any) => `${it.name} (×${it.quantity})`).join(', ') || 'Custom Mandate'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-white">
                        {o.currency} {Number(o.total_amount).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px]">
                        <span
                          className={
                            o.payment_status === 'PAID'
                              ? 'text-emerald-400'
                              : o.payment_status === 'REFUNDED'
                              ? 'text-slate-400'
                              : 'text-amber-300'
                          }
                        >
                          {o.payment_status}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-200">{o.order_status}</td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-400 tabular-nums">
                        {o.created_at.slice(0, 10)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          <button
                            onClick={() => openOrderDetail(o)}
                            className="px-2 py-1 text-[11px] bg-[#08090C] border border-[#303744] text-slate-200 rounded cursor-pointer"
                          >
                            View / Edit
                          </button>
                          {canWrite && (
                            <>
                              {o.order_status !== 'ACTIVE' && o.order_status !== 'REFUNDED' && (
                                <button
                                  onClick={() => updateOrderStatus(o.id, 'ACTIVE')}
                                  className="px-2 py-1 text-[11px] bg-emerald-950/60 border border-emerald-800 text-emerald-300 rounded cursor-pointer flex items-center gap-1"
                                >
                                  <CheckCircle2 size={11} />
                                  <span>Activate</span>
                                </button>
                              )}
                              {o.order_status === 'PAID' && (
                                <button
                                  onClick={() => updateOrderStatus(o.id, 'PROCESSING')}
                                  className="px-2 py-1 text-[11px] bg-[#081D3A] border border-[#123B73] text-slate-200 rounded cursor-pointer"
                                >
                                  Processing
                                </button>
                              )}
                              <button
                                onClick={() => resendOrderEmail(o.id)}
                                className="px-2 py-1 text-[11px] bg-[#08090C] border border-[#303744] text-slate-300 rounded cursor-pointer flex items-center gap-1"
                                title="Resend order confirmation email"
                              >
                                <Mail size={11} />
                                <span>Email</span>
                              </button>
                            </>
                          )}
                          {canRefund && o.payment_status === 'PAID' && (
                            <button
                              onClick={() => handleRefundOrder(o)}
                              className="px-2 py-1 text-[11px] bg-rose-950/40 border border-rose-800/60 text-rose-300 rounded cursor-pointer flex items-center gap-1"
                            >
                              <RotateCcw size={11} />
                              <span>Refund</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-xl w-full p-6 shadow-2xl relative space-y-5 text-xs my-8">
            <button
              onClick={() => setSelectedOrder(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
            <div>
              <div className="font-mono text-[#C7A45A] uppercase">{selectedOrder.order_number}</div>
              <h2 className="text-lg font-bold text-white font-heading">{selectedOrder.client_name}</h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-[#08090C] border border-[#303744] rounded-lg font-mono">
              <div>
                <div className="text-[10px] text-slate-400">Payment Status</div>
                <div className="text-white font-bold">{selectedOrder.payment_status}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Order Status</div>
                <div className="text-white font-bold">{selectedOrder.order_status}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Subtotal</div>
                <div className="text-slate-200 tabular-nums">
                  {selectedOrder.currency} {Number(selectedOrder.subtotal).toLocaleString('en-IN')}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">GST / Disc</div>
                <div className="text-slate-200 tabular-nums">
                  +{Number(selectedOrder.gst_amount).toLocaleString('en-IN')} / -{Number(selectedOrder.discount).toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {/* Itemized Services & Products */}
            <div className="space-y-2">
              <div className="text-[10px] font-mono uppercase text-slate-400">Itemized Scope</div>
              <div className="bg-[#08090C] border border-[#303744] rounded-lg divide-y divide-[#303744]/50">
                {selectedItems.map((it: any, idx: number) => (
                  <div key={idx} className="px-3 py-2 flex justify-between items-center">
                    <div>
                      <span className="text-white font-medium">{it.name}</span>
                      <span className="text-slate-400 ml-2 font-mono">×{it.quantity}</span>
                    </div>
                    <span className="font-mono text-slate-200 tabular-nums">
                      {selectedOrder.currency} {Number(it.total || it.unitPrice * it.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Linked Payment Verification Info */}
            {selectedPayment && (
              <div className="p-3 bg-[#08090C] border border-[#303744] rounded-lg font-mono text-[11px] flex flex-wrap justify-between gap-2">
                <span className="text-slate-400">
                  Razorpay Ref:{' '}
                  <strong className="text-white">
                    {selectedPayment.razorpay_payment_id || selectedPayment.razorpay_order_id || 'Pending'}
                  </strong>
                </span>
                <span className="text-emerald-400">{selectedPayment.status}</span>
              </div>
            )}

            {/* Editable Status & Notes */}
            {canWrite && (
              <div className="space-y-3 pt-2 border-t border-[#303744]">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Order Status</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                    >
                      {['PENDING', 'PAYMENT_PENDING', 'PAID', 'PROCESSING', 'ACTIVE', 'COMPLETED', 'CANCELLED', 'REFUNDED'].map(
                        (st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() => openLinkedInvoice(selectedOrder)}
                      className="w-full py-2 px-3 bg-[#081D3A] border border-[#123B73] hover:border-[#C7A45A] text-white rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <FileText size={13} className="text-[#C7A45A]" />
                      <span>View Linked Invoice PDF</span>
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Fulfillment / Internal Notes</label>
                  <textarea
                    rows={2}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Add onboarding or fulfillment notes..."
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-between items-center font-mono pt-3 border-t border-[#303744]">
              <div>
                <span className="text-slate-400 mr-2">Total Payable:</span>
                <span className="text-lg font-bold text-emerald-400 tabular-nums">
                  {selectedOrder.currency} {Number(selectedOrder.total_amount).toLocaleString('en-IN')}
                </span>
              </div>
              {canWrite && (
                <button
                  type="button"
                  onClick={() => updateOrderStatus(selectedOrder.id, editStatus, editNotes)}
                  className="px-4 py-2 bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] font-sans font-bold rounded-lg cursor-pointer"
                >
                  Save Order Changes
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <InvoicePdfModal invoice={pdfInvoice} onClose={() => setPdfInvoice(null)} />
    </div>
  );
};
