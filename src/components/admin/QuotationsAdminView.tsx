import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { ArrowRightCircle, Edit3, FileText, Plus, RefreshCw, ScrollText, Trash2, X } from 'lucide-react';

interface QuoteItemInput {
  description: string;
  quantity: number;
  unitPrice: number;
}

interface QuotationRow {
  id: string;
  quote_number: string;
  client_id: string;
  client_name: string;
  company_name: string;
  client_email: string;
  items_json: string;
  subtotal: number;
  discount: number;
  gst_amount: number;
  total_amount: number;
  currency: string;
  terms: string;
  validity_date: string;
  notes: string;
  status: string;
  created_at: string;
}

interface AgreementRow {
  id: string;
  client_id: string;
  title: string;
  type: string;
  reference_code: string;
  status: string;
  effective_date: string;
  expiry_date: string;
  summary: string;
}

interface ClientOption {
  id: string;
  client_code: string;
  company_name: string;
  contact_name: string;
  currency: string;
}

export const QuotationsAdminView: React.FC = () => {
  const { hasPermission } = useAuth();
  const canWrite = hasPermission('quotations:write');
  const canInvoice = hasPermission('invoices:write');

  const [tab, setTab] = useState<'quotations' | 'agreements'>('quotations');
  const [quotations, setQuotations] = useState<QuotationRow[]>([]);
  const [agreements, setAgreements] = useState<AgreementRow[]>([]);
  const [clients, setClients] = useState<ClientOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [quoteModal, setQuoteModal] = useState(false);
  const [editingQuotation, setEditingQuotation] = useState<QuotationRow | null>(null);
  const [qForm, setQForm] = useState({
    clientId: '',
    items: [{ description: 'Strategic Transformation Advisory Mandate', quantity: 1, unitPrice: 150000 }] as QuoteItemInput[],
    discount: 0,
    gstRate: 18,
    validityDate: new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10),
    terms: 'Net 15 days upon formal acceptance.',
    notes: '',
    status: 'SENT',
  });

  const [agrModal, setAgrModal] = useState(false);
  const [agrForm, setAgrForm] = useState({
    clientId: '',
    title: 'Master Services Agreement (MSA)',
    type: 'MSA',
    status: 'SENT',
    effectiveDate: new Date().toISOString().slice(0, 10),
    expiryDate: new Date(Date.now() + 365 * 86400_000).toISOString().slice(0, 10),
    summary: 'Consulting master engagement terms, confidentiality, and IP ownership clauses.',
  });

  const loadData = async () => {
    setLoading(true);
    const [qRes, aRes, cRes] = await Promise.all([
      apiFetch<{ quotations: QuotationRow[] }>('/api/admin/quotations'),
      apiFetch<{ agreements: AgreementRow[] }>('/api/admin/agreements'),
      apiFetch<{ clients: ClientOption[] }>('/api/admin/clients'),
    ]);
    if (qRes.ok && qRes.data?.quotations) setQuotations(qRes.data.quotations);
    if (aRes.ok && aRes.data?.agreements) setAgreements(aRes.data.agreements);
    if (cRes.ok && cRes.data?.clients) {
      setClients(cRes.data.clients);
      if (cRes.data.clients.length > 0 && !qForm.clientId) {
        setQForm((prev) => ({ ...prev, clientId: cRes.data!.clients[0].id }));
        setAgrForm((prev) => ({ ...prev, clientId: cRes.data!.clients[0].id }));
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateQuoteModal = () => {
    setEditingQuotation(null);
    setQForm({
      clientId: clients[0]?.id || '',
      items: [{ description: 'Strategic Transformation Advisory Mandate', quantity: 1, unitPrice: 150000 }],
      discount: 0,
      gstRate: 18,
      validityDate: new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10),
      terms: 'Net 15 days upon formal acceptance.',
      notes: '',
      status: 'SENT',
    });
    setQuoteModal(true);
  };

  const openEditQuoteModal = (q: QuotationRow) => {
    let parsedItems: QuoteItemInput[] = [];
    try {
      parsedItems = JSON.parse(q.items_json || '[]').map((it: any) => ({
        description: String(it.description || ''),
        quantity: Number(it.quantity || 1),
        unitPrice: Number(it.unitPrice || 0),
      }));
    } catch {
      parsedItems = [];
    }
    if (parsedItems.length === 0) {
      parsedItems = [{ description: 'Consulting Advisory Scope', quantity: 1, unitPrice: Number(q.subtotal || 0) }];
    }
    const taxable = Math.max(1, Number(q.subtotal || 0) - Number(q.discount || 0));
    const inferredGst = q.subtotal > 0 ? Math.round((Number(q.gst_amount || 0) / taxable) * 100) : 18;

    setEditingQuotation(q);
    setQForm({
      clientId: q.client_id,
      items: parsedItems,
      discount: Number(q.discount || 0),
      gstRate: inferredGst,
      validityDate: q.validity_date || new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10),
      terms: q.terms || 'Net 15 days upon formal acceptance.',
      notes: q.notes || '',
      status: q.status,
    });
    setQuoteModal(true);
  };

  const handleSaveQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = qForm.items.filter((i) => i.description.trim() && Number(i.quantity) > 0);
    if (validItems.length === 0) {
      setFeedback('Add at least one valid line item.');
      return;
    }

    if (editingQuotation) {
      const res = await apiFetch<{ quotation: QuotationRow }>(`/api/admin/quotations/${editingQuotation.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          items: validItems,
          discount: qForm.discount,
          gstRate: qForm.gstRate,
          validityDate: qForm.validityDate,
          terms: qForm.terms,
          notes: qForm.notes,
          status: qForm.status,
        }),
      });
      if (res.ok) {
        setQuoteModal(false);
        setEditingQuotation(null);
        setFeedback(`Quotation ${editingQuotation.quote_number} updated and client notified (QUOTE_UPDATED).`);
        loadData();
      } else {
        setFeedback(res.error || 'Failed to update quotation.');
      }
      return;
    }

    const res = await apiFetch<{ quotation: QuotationRow }>('/api/admin/quotations', {
      method: 'POST',
      body: JSON.stringify({
        clientId: qForm.clientId,
        items: validItems,
        discount: qForm.discount,
        gstRate: qForm.gstRate,
        validityDate: qForm.validityDate,
        terms: qForm.terms,
        notes: qForm.notes,
        status: qForm.status,
      }),
    });
    if (res.ok) {
      setQuoteModal(false);
      setFeedback(`Quotation ${res.data?.quotation.quote_number} issued and emailed to client.`);
      loadData();
    } else {
      setFeedback(res.error || 'Failed to create quotation.');
    }
  };

  const handleConvertToInvoice = async (quoteId: string, quoteNumber: string) => {
    const res = await apiFetch<{ invoice: { invoice_number: string } }>(`/api/admin/quotations/${quoteId}/convert`, {
      method: 'POST',
    });
    if (res.ok) {
      setFeedback(`Converted ${quoteNumber} into Invoice ${res.data?.invoice.invoice_number} and notified client.`);
      loadData();
    } else {
      setFeedback(res.error || 'Failed to convert quotation.');
    }
  };

  const handleCreateAgreement = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch('/api/admin/agreements', {
      method: 'POST',
      body: JSON.stringify(agrForm),
    });
    if (res.ok) {
      setAgrModal(false);
      setFeedback('Client agreement published to Client Portal.');
      loadData();
    } else {
      setFeedback(res.error || 'Failed to create agreement.');
    }
  };

  const quotePreviewSubtotal = qForm.items.reduce((s, it) => s + Number(it.quantity || 1) * Number(it.unitPrice || 0), 0);
  const quotePreviewTaxable = Math.max(0, quotePreviewSubtotal - Number(qForm.discount || 0));
  const quotePreviewGst = Math.round(quotePreviewTaxable * (Number(qForm.gstRate || 0) / 100) * 100) / 100;
  const quotePreviewTotal = Math.round((quotePreviewTaxable + quotePreviewGst) * 100) / 100;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#303744]">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] mb-1">
            COMMERCIAL QUOTES & GOVERNANCE CONTRACTS
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Quotations & Client Agreements
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Issue formal multi-line quotations visible inside Client Portals and convert accepted quotes directly into tax invoices.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            className="flex items-center gap-1.5 px-3 py-2 text-xs bg-[#171A20] border border-[#303744] text-slate-300 rounded-lg cursor-pointer"
          >
            <RefreshCw size={13} />
            <span>Refresh</span>
          </button>
          {canWrite && (
            <button
              onClick={openCreateQuoteModal}
              disabled={clients.length === 0}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#C7A45A] text-[#08090C] rounded-lg disabled:opacity-40 cursor-pointer"
            >
              <Plus size={14} />
              <span>Create Quotation</span>
            </button>
          )}
          <button
            onClick={() => setAgrModal(true)}
            disabled={clients.length === 0}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#081D3A] border border-[#123B73] text-white rounded-lg disabled:opacity-40 cursor-pointer"
          >
            <ScrollText size={14} />
            <span>Add MSA / SOW</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div className="p-3 bg-[#171A20] border border-[#C7A45A]/40 rounded-lg text-xs text-slate-200 flex justify-between items-center">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-white cursor-pointer">
            <X size={14} />
          </button>
        </div>
      )}

      {clients.length === 0 && !loading && (
        <div className="p-4 bg-[#171A20] border border-amber-800/50 rounded-lg text-xs text-amber-300">
          Onboard a client first under Client Directory before issuing backend Quotations or MSA/SOW Agreements.
        </div>
      )}

      <div className="flex items-center gap-2 p-1 bg-[#171A20] border border-[#303744] rounded-lg text-xs">
        <button
          onClick={() => setTab('quotations')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg cursor-pointer ${
            tab === 'quotations' ? 'bg-[#123B73] text-white font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <FileText size={13} />
          <span>Quotations ({quotations.length})</span>
        </button>
        <button
          onClick={() => setTab('agreements')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg cursor-pointer ${
            tab === 'agreements' ? 'bg-[#123B73] text-white font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <ScrollText size={13} />
          <span>MSA & SOW Agreements ({agreements.length})</span>
        </button>
      </div>

      {tab === 'quotations' ? (
        <div className="bg-[#171A20] border border-[#303744] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#08090C] border-b border-[#303744] text-[10px] font-mono uppercase text-slate-400">
                <tr>
                  <th className="py-3 px-4">Quote #</th>
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4">Scope Summary</th>
                  <th className="py-3 px-4 text-right">Total Value</th>
                  <th className="py-3 px-4">Valid Until</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#303744]/50">
                {quotations.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400">
                      No quotations created yet.
                    </td>
                  </tr>
                ) : (
                  quotations.map((q) => {
                    const items = JSON.parse(q.items_json || '[]');
                    return (
                      <tr key={q.id} className="hover:bg-[#08090C]/40">
                        <td className="py-3 px-4 font-mono font-bold text-[#C7A45A]">{q.quote_number}</td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-white">{q.company_name}</div>
                          <div className="text-[11px] text-slate-400">{q.client_email}</div>
                        </td>
                        <td className="py-3 px-4 text-slate-300">
                          {items.map((it: any) => `${it.description} (×${it.quantity || 1})`).join(', ')}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-white">
                          {q.currency} {Number(q.total_amount).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-400 tabular-nums">{q.validity_date}</td>
                        <td className="py-3 px-4 font-mono text-[11px]">
                          <span
                            className={
                              q.status === 'ACCEPTED' || q.status === 'CONVERTED'
                                ? 'text-emerald-400'
                                : q.status === 'REJECTED'
                                ? 'text-rose-400'
                                : q.status === 'VIEWED'
                                ? 'text-sky-300'
                                : 'text-amber-300'
                            }
                          >
                            {q.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {canWrite && q.status !== 'CONVERTED' && (
                              <button
                                onClick={() => openEditQuoteModal(q)}
                                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] bg-[#08090C] border border-[#303744] hover:border-[#C7A45A] text-slate-200 rounded cursor-pointer"
                              >
                                <Edit3 size={11} />
                                <span>Edit</span>
                              </button>
                            )}
                            {canInvoice && q.status !== 'CONVERTED' && (
                              <button
                                onClick={() => handleConvertToInvoice(q.id, q.quote_number)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] bg-[#C7A45A] text-[#08090C] font-semibold rounded cursor-pointer"
                              >
                                <ArrowRightCircle size={12} />
                                <span>Convert to Invoice</span>
                              </button>
                            )}
                            {q.status === 'CONVERTED' && (
                              <span className="font-mono text-[11px] text-emerald-400">Invoiced</span>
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
      ) : (
        <div className="bg-[#171A20] border border-[#303744] rounded-xl overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#08090C] border-b border-[#303744] text-[10px] font-mono uppercase text-slate-400">
              <tr>
                <th className="py-3 px-4">Reference</th>
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Effective</th>
                <th className="py-3 px-4">Expiry</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#303744]/50">
              {agreements.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    No MSA or SOW agreements published yet.
                  </td>
                </tr>
              ) : (
                agreements.map((a) => (
                  <tr key={a.id}>
                    <td className="py-3 px-4 font-mono text-[#C7A45A]">{a.reference_code}</td>
                    <td className="py-3 px-4 text-white font-semibold">{a.title}</td>
                    <td className="py-3 px-4 font-mono text-slate-300">{a.type}</td>
                    <td className="py-3 px-4 font-mono text-slate-400 tabular-nums">{a.effective_date}</td>
                    <td className="py-3 px-4 font-mono text-slate-400 tabular-nums">{a.expiry_date || '—'}</td>
                    <td className="py-3 px-4 font-mono text-emerald-400">{a.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Quotation Modal */}
      {quoteModal && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-2xl w-full p-6 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => {
                setQuoteModal(false);
                setEditingQuotation(null);
              }}
              className="absolute top-5 right-5 text-slate-400 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
            <h2 className="text-lg font-bold text-white font-heading mb-4">
              {editingQuotation ? `Edit Quotation ${editingQuotation.quote_number}` : 'Create Client Quotation'}
            </h2>
            <form onSubmit={handleSaveQuotation} className="space-y-4 text-xs">
              {!editingQuotation && (
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Client *</label>
                  <select
                    required
                    value={qForm.clientId}
                    onChange={(e) => setQForm({ ...qForm, clientId: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  >
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.company_name} ({c.client_code})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Dynamic Multi-Line Scope Items */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-slate-300 font-medium">Quotation Line Items *</label>
                  <button
                    type="button"
                    onClick={() =>
                      setQForm({
                        ...qForm,
                        items: [...qForm.items, { description: '', quantity: 1, unitPrice: 50000 }],
                      })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#081D3A] border border-[#123B73] text-[#C7A45A] rounded cursor-pointer text-[11px]"
                  >
                    <Plus size={12} />
                    <span>Add Line Item</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {qForm.items.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-[#08090C] p-2.5 rounded-lg border border-[#303744]">
                      <div className="col-span-6">
                        <input
                          type="text"
                          required
                          placeholder="Deliverable / Workstream description"
                          value={item.description}
                          onChange={(e) => {
                            const next = [...qForm.items];
                            next[idx] = { ...next[idx], description: e.target.value };
                            setQForm({ ...qForm, items: next });
                          }}
                          className="w-full bg-[#171A20] border border-[#303744] rounded px-2.5 py-1.5 text-white"
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          type="number"
                          required
                          min={1}
                          title="Quantity"
                          value={item.quantity}
                          onChange={(e) => {
                            const next = [...qForm.items];
                            next[idx] = { ...next[idx], quantity: Number(e.target.value) };
                            setQForm({ ...qForm, items: next });
                          }}
                          className="w-full bg-[#171A20] border border-[#303744] rounded px-2 py-1.5 text-white font-mono text-center"
                        />
                      </div>
                      <div className="col-span-3">
                        <input
                          type="number"
                          required
                          min={0}
                          title="Unit Fee"
                          value={item.unitPrice}
                          onChange={(e) => {
                            const next = [...qForm.items];
                            next[idx] = { ...next[idx], unitPrice: Number(e.target.value) };
                            setQForm({ ...qForm, items: next });
                          }}
                          className="w-full bg-[#171A20] border border-[#303744] rounded px-2.5 py-1.5 text-white font-mono text-right"
                        />
                      </div>
                      <div className="col-span-1 flex justify-end">
                        <button
                          type="button"
                          disabled={qForm.items.length === 1}
                          onClick={() =>
                            setQForm({
                              ...qForm,
                              items: qForm.items.filter((_, i) => i !== idx),
                            })
                          }
                          className="p-1 text-slate-400 hover:text-rose-400 disabled:opacity-30 cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Discount</label>
                  <input
                    type="number"
                    min={0}
                    value={qForm.discount}
                    onChange={(e) => setQForm({ ...qForm, discount: Number(e.target.value) })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">GST (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={qForm.gstRate}
                    onChange={(e) => setQForm({ ...qForm, gstRate: Number(e.target.value) })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Validity Date</label>
                  <input
                    type="date"
                    value={qForm.validityDate}
                    onChange={(e) => setQForm({ ...qForm, validityDate: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Commercial Terms</label>
                  <input
                    type="text"
                    value={qForm.terms}
                    onChange={(e) => setQForm({ ...qForm, terms: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Status</label>
                  <select
                    value={qForm.status}
                    onChange={(e) => setQForm({ ...qForm, status: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  >
                    <option value="SENT">SENT (Emails Client)</option>
                    <option value="DRAFT">DRAFT</option>
                    <option value="VIEWED">VIEWED</option>
                    <option value="ACCEPTED">ACCEPTED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>
              </div>

              <div className="p-3 bg-[#08090C] border border-[#303744] rounded-lg flex flex-wrap justify-between items-center gap-2 font-mono">
                <span className="text-slate-400">
                  Subtotal: {quotePreviewSubtotal.toLocaleString('en-IN')} · GST: {quotePreviewGst.toLocaleString('en-IN')}
                </span>
                <span className="text-emerald-400 font-bold text-sm">
                  Total: {quotePreviewTotal.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="pt-3 border-t border-[#303744] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setQuoteModal(false);
                    setEditingQuotation(null);
                  }}
                  className="px-4 py-2 bg-[#08090C] border border-[#303744] text-slate-300 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#C7A45A] text-[#08090C] font-semibold rounded-lg cursor-pointer"
                >
                  {editingQuotation ? 'Update Quotation & Notify' : 'Issue Quotation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Agreement Modal */}
      {agrModal && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setAgrModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
            <h2 className="text-lg font-bold text-white font-heading mb-4">Publish MSA / SOW Agreement</h2>
            <form onSubmit={handleCreateAgreement} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Client *</label>
                <select
                  required
                  value={agrForm.clientId}
                  onChange={(e) => setAgrForm({ ...agrForm, clientId: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.company_name} ({c.client_code})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Document Type</label>
                  <select
                    value={agrForm.type}
                    onChange={(e) => setAgrForm({ ...agrForm, type: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  >
                    <option value="MSA">MSA</option>
                    <option value="SOW">SOW</option>
                    <option value="NDA">NDA</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Status</label>
                  <select
                    value={agrForm.status}
                    onChange={(e) => setAgrForm({ ...agrForm, status: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  >
                    <option value="SENT">SENT</option>
                    <option value="SIGNED">SIGNED</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-medium mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={agrForm.title}
                  onChange={(e) => setAgrForm({ ...agrForm, title: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Effective Date</label>
                  <input
                    type="date"
                    value={agrForm.effectiveDate}
                    onChange={(e) => setAgrForm({ ...agrForm, effectiveDate: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Expiry Date</label>
                  <input
                    type="date"
                    value={agrForm.expiryDate}
                    onChange={(e) => setAgrForm({ ...agrForm, expiryDate: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>
              <div className="pt-3 border-t border-[#303744] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAgrModal(false)}
                  className="px-4 py-2 bg-[#08090C] border border-[#303744] text-slate-300 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#C7A45A] text-[#08090C] font-semibold rounded-lg cursor-pointer"
                >
                  Publish Agreement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
