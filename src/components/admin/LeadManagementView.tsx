import React, { useState, useMemo, useEffect } from 'react';
import { apiFetch } from '../../lib/api';
import { useCrm, formatCurrency } from '../../context/CrmContext';
import { CurrencyCode, Lead, LeadStatus, PriorityLevel } from '../../types/crm';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Download,
  Filter,
  Mail,
  MoreVertical,
  Phone,
  Plus,
  Search,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';

const STAGES: LeadStatus[] = [
  'New Lead',
  'Contacted',
  'Meeting Scheduled',
  'Qualified',
  'Proposal Sent',
  'Negotiation',
  'Won',
  'Lost',
];

export const LeadManagementView: React.FC = () => {
  const { leads, addLead, updateLead, deleteLead, convertLeadToClient, setAdminTab, mergeServerLeads } = useCrm();

  // Pull website enquiries and consultation bookings saved on the server.
  useEffect(() => {
    apiFetch<{ leads: any[] }>('/api/admin/leads').then((res) => {
      if (res.ok && res.data?.leads) mergeServerLeads(res.data.leads);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);

  // Form state for creating / editing lead
  const [formData, setFormData] = useState({
    companyName: '',
    contactPerson: '',
    email: '',
    phone: '',
    whatsapp: '',
    country: 'India',
    website: '',
    industry: 'Technology & SaaS',
    companySize: '10–50 Employees',
    leadSource: 'Website Contact' as Lead['leadSource'],
    interestedService: 'Business Growth Strategy',
    estimatedDealValue: 350000,
    currency: 'INR' as CurrencyCode,
    assignedSalesExecutive: 'Alistair Vance',
    status: 'New Lead' as LeadStatus,
    priority: 'Medium' as PriorityLevel,
    followUpDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    notes: '',
  });

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const matchesStatus = statusFilter === 'All' || lead.status === statusFilter;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        lead.companyName.toLowerCase().includes(q) ||
        lead.contactPerson.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        lead.country.toLowerCase().includes(q) ||
        lead.interestedService.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [leads, statusFilter, searchQuery]);

  const handleOpenAddModal = () => {
    setEditingLead(null);
    setFormData({
      companyName: '',
      contactPerson: '',
      email: '',
      phone: '',
      whatsapp: '',
      country: 'India',
      website: '',
      industry: 'Technology & SaaS',
      companySize: '10–50 Employees',
      leadSource: 'Website Contact',
      interestedService: 'Business Growth Strategy',
      estimatedDealValue: 350000,
      currency: 'INR',
      assignedSalesExecutive: 'Alistair Vance',
      status: 'New Lead',
      priority: 'Medium',
      followUpDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      notes: '',
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (lead: Lead) => {
    setEditingLead(lead);
    setFormData({
      companyName: lead.companyName,
      contactPerson: lead.contactPerson,
      email: lead.email,
      phone: lead.phone,
      whatsapp: lead.whatsapp || '',
      country: lead.country,
      website: lead.website || '',
      industry: lead.industry,
      companySize: lead.companySize || '10–50 Employees',
      leadSource: lead.leadSource,
      interestedService: lead.interestedService,
      estimatedDealValue: lead.estimatedDealValue,
      currency: lead.currency,
      assignedSalesExecutive: lead.assignedSalesExecutive,
      status: lead.status,
      priority: lead.priority,
      followUpDate: lead.followUpDate || '',
      notes: lead.notes || '',
    });
    setModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.companyName.trim() || !formData.email.trim()) {
      alert('Company Name and Email are required.');
      return;
    }

    if (editingLead) {
      updateLead({
        ...editingLead,
        ...formData,
      });
    } else {
      addLead(formData);
    }
    setModalOpen(false);
  };

  const handleExportCSV = () => {
    if (leads.length === 0) {
      alert('No leads to export.');
      return;
    }

    const headers = [
      'Lead Code',
      'Company Name',
      'Contact Person',
      'Email',
      'Phone',
      'Country',
      'Industry',
      'Service',
      'Deal Value',
      'Currency',
      'Status',
      'Priority',
      'Assigned To',
      'Created At',
    ];

    const rows = leads.map((l) => [
      `"${l.leadCode}"`,
      `"${l.companyName}"`,
      `"${l.contactPerson}"`,
      `"${l.email}"`,
      `"${l.phone}"`,
      `"${l.country}"`,
      `"${l.industry}"`,
      `"${l.interestedService}"`,
      l.estimatedDealValue,
      `"${l.currency}"`,
      `"${l.status}"`,
      `"${l.priority}"`,
      `"${l.assignedSalesExecutive}"`,
      `"${l.createdAt.slice(0, 10)}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `atlas_leads_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Title & Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#303744]">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] mb-1">
            CLIENT ACQUISITION & PIPELINE
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Lead Management CRM
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage inbound client acquisition across India and international markets.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 text-xs bg-[#171A20] hover:bg-[#303744] text-slate-300 border border-[#303744] rounded-lg transition-colors cursor-pointer"
          >
            <Download size={13} />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] rounded-lg transition-colors shadow-sm cursor-pointer"
          >
            <Plus size={14} />
            <span>Add New Lead</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search leads by company, contact, email, country..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#171A20] border border-[#303744] rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#C7A45A]"
          />
        </div>

        {/* View mode & stage filters */}
        <div className="flex items-center gap-2 overflow-x-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#171A20] border border-[#303744] text-xs text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
          >
            <option value="All">All Stages ({leads.length})</option>
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {s} ({leads.filter((l) => l.status === s).length})
              </option>
            ))}
          </select>

          <div className="flex p-0.5 bg-[#171A20] border border-[#303744] rounded-lg">
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 text-xs rounded transition-colors ${
                viewMode === 'table' ? 'bg-[#123B73] text-white font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Table View
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 text-xs rounded transition-colors ${
                viewMode === 'kanban' ? 'bg-[#123B73] text-white font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Pipeline Kanban
            </button>
          </div>
        </div>
      </div>

      {/* Leads Table View */}
      {viewMode === 'table' && (
        <div className="bg-[#171A20] border border-[#303744] rounded-xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#08090C] border-b border-[#303744] text-[10px] font-mono uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="py-3.5 px-4 w-28">Lead Code</th>
                  <th className="py-3.5 px-4">Company & Contact</th>
                  <th className="py-3.5 px-4">Service & Deal Value</th>
                  <th className="py-3.5 px-4">Country & Market</th>
                  <th className="py-3.5 px-4">Stage</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4">Follow-up</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#303744]/40">
                {filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-[#08090C]/60 transition-colors">
                    <td className="py-3 px-4 font-mono text-[#C7A45A] font-semibold">
                      {lead.leadCode}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-white text-sm font-heading">
                        {lead.companyName}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {lead.contactPerson} · {lead.email}
                      </div>
                      {lead.phone && (
                        <div className="text-[10px] text-slate-400 font-mono">
                          {lead.phone}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-white font-medium">{lead.interestedService}</div>
                      <div className="text-emerald-400 font-mono font-bold text-xs mt-0.5">
                        {formatCurrency(lead.estimatedDealValue, lead.currency)}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-[#08090C] border border-[#303744] text-[11px] text-slate-300">
                        {lead.country}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={lead.status}
                        onChange={(e) => updateLead({ ...lead, status: e.target.value as LeadStatus })}
                        className={`text-[10px] font-mono uppercase px-2 py-1 rounded border focus:outline-none ${
                          lead.status === 'Won'
                            ? 'bg-emerald-950/80 border-emerald-700 text-emerald-300'
                            : lead.status === 'Lost'
                            ? 'bg-rose-950/80 border-rose-700 text-rose-300'
                            : lead.status === 'New Lead'
                            ? 'bg-blue-950/80 border-blue-700 text-blue-300'
                            : 'bg-[#08090C] border-[#303744] text-slate-300'
                        }`}
                      >
                        {STAGES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded ${
                          lead.priority === 'High'
                            ? 'bg-rose-950 text-rose-300'
                            : lead.priority === 'Medium'
                            ? 'bg-amber-950 text-amber-300'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {lead.priority}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">
                      {lead.followUpDate || '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {lead.status === 'Won' && (
                          <button
                            onClick={() => {
                              const client = convertLeadToClient(lead.id);
                              if (client) {
                                alert(`Lead converted to Active Client: ${client.companyName} (${client.clientCode})`);
                                setAdminTab('clients');
                              }
                            }}
                            className="px-2.5 py-1 text-[10px] font-semibold bg-[#123B73] hover:bg-[#1a4b8f] text-white rounded transition-colors"
                            title="Convert Won Lead to Active Client Account"
                          >
                            Convert to Client
                          </button>
                        )}

                        <button
                          onClick={() => handleOpenEdit(lead)}
                          className="px-2 py-1 text-[11px] text-slate-300 hover:text-white bg-[#08090C] border border-[#303744] rounded"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete lead ${lead.companyName}?`)) {
                              deleteLead(lead.id);
                            }
                          }}
                          className="p-1 text-slate-400 hover:text-rose-400 rounded"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredLeads.length === 0 && (
            <div className="p-12 text-center space-y-3">
              <Users size={32} className="text-slate-400 mx-auto" />
              <div className="text-sm font-semibold text-white">No Leads Found</div>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                All business figures start at zero. Inquiries from the website contact and booking forms will automatically register here.
              </p>
              <button
                onClick={handleOpenAddModal}
                className="px-4 py-2 text-xs font-semibold bg-[#C7A45A] text-[#08090C] rounded-lg mt-2 cursor-pointer"
              >
                Add First Prospect
              </button>
            </div>
          )}
        </div>
      )}

      {/* Kanban Board View */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 overflow-x-auto pb-4">
          {STAGES.slice(0, 7).map((stage) => {
            const stageLeads = leads.filter((l) => l.status === stage);
            return (
              <div
                key={stage}
                className="bg-[#171A20] border border-[#303744] rounded-xl p-4 flex flex-col min-w-[260px] space-y-3"
              >
                <div className="flex items-center justify-between pb-2 border-b border-[#303744] text-xs font-bold text-white">
                  <span>{stage}</span>
                  <span className="font-mono text-[11px] px-2 py-0.2 rounded-full bg-[#08090C] text-[#C7A45A]">
                    {stageLeads.length}
                  </span>
                </div>

                <div className="space-y-2.5 flex-1">
                  {stageLeads.map((lead) => (
                    <div
                      key={lead.id}
                      onClick={() => handleOpenEdit(lead)}
                      className="p-3 bg-[#08090C] border border-[#303744] hover:border-[#C7A45A] rounded-lg space-y-2 cursor-pointer transition-colors"
                    >
                      <div className="flex justify-between items-start text-xs font-bold text-white">
                        <span>{lead.companyName}</span>
                        <span className="text-[10px] font-mono text-[#C7A45A]">{lead.leadCode}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {lead.contactPerson} · {lead.country}
                      </div>
                      <div className="flex justify-between items-center text-xs font-mono">
                        <span className="text-emerald-400 font-bold">
                          {formatCurrency(lead.estimatedDealValue, lead.currency)}
                        </span>
                        <span className="text-[10px] text-slate-400">{lead.interestedService}</span>
                      </div>
                    </div>
                  ))}

                  {stageLeads.length === 0 && (
                    <div className="h-24 border border-dashed border-[#303744]/60 rounded-lg flex items-center justify-center text-[11px] text-slate-400">
                      Empty stage
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Lead Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white"
            >
              <X size={18} />
            </button>

            <h2 className="text-xl font-bold text-white font-heading mb-1">
              {editingLead ? `Edit Lead: ${editingLead.companyName}` : 'Add New Prospect to CRM'}
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Record new prospect details across India and international markets.
            </p>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white focus:border-[#C7A45A]"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Contact Person *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white focus:border-[#C7A45A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Corporate Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white focus:border-[#C7A45A]"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 or international format"
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white focus:border-[#C7A45A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    placeholder="e.g. India, USA, UK, UAE"
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white focus:border-[#C7A45A]"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Industry
                  </label>
                  <input
                    type="text"
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white focus:border-[#C7A45A]"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Lead Source
                  </label>
                  <select
                    value={formData.leadSource}
                    onChange={(e) => setFormData({ ...formData, leadSource: e.target.value as any })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white focus:border-[#C7A45A]"
                  >
                    <option value="Website Contact">Website Contact</option>
                    <option value="Consultation Booking">Consultation Booking</option>
                    <option value="Custom Scope Request">Custom Scope Request</option>
                    <option value="Direct Referral">Direct Referral</option>
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="Outbound">Outbound</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Service of Interest
                  </label>
                  <input
                    type="text"
                    value={formData.interestedService}
                    onChange={(e) => setFormData({ ...formData, interestedService: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white focus:border-[#C7A45A]"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Est. Deal Value
                  </label>
                  <input
                    type="number"
                    value={formData.estimatedDealValue}
                    onChange={(e) => setFormData({ ...formData, estimatedDealValue: Number(e.target.value) })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white focus:border-[#C7A45A]"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Currency
                  </label>
                  <select
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value as CurrencyCode })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white focus:border-[#C7A45A]"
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Pipeline Stage
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as LeadStatus })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white focus:border-[#C7A45A]"
                  >
                    {STAGES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Priority
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as PriorityLevel })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white focus:border-[#C7A45A]"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Follow-up Date
                  </label>
                  <input
                    type="date"
                    value={formData.followUpDate}
                    onChange={(e) => setFormData({ ...formData, followUpDate: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white focus:border-[#C7A45A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">
                  Discovery & Engagement Notes
                </label>
                <textarea
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Record call summary, client specific objectives, or next steps..."
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white focus:border-[#C7A45A]"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-[#303744]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-[#08090C] border border-[#303744] text-slate-300 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#C7A45A] text-[#08090C] font-semibold uppercase tracking-wider rounded-lg hover:bg-[#d5b367]"
                >
                  {editingLead ? 'Update Lead' : 'Save Prospect'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
