import React, { useEffect, useState } from 'react';
import { useCrm, formatCurrency } from '../../context/CrmContext';
import { apiFetch } from '../../lib/api';
import { ClientType, CurrencyCode } from '../../types/crm';
import {
  CheckCircle2,
  Copy,
  LifeBuoy,
  Lock,
  Plus,
  RefreshCw,
  Search,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';

interface ServerClientRow {
  id: string;
  user_id: string;
  client_code: string;
  company_name: string;
  contact_name: string;
  email: string;
  phone: string;
  gstin: string;
  billing_address: string;
  country: string;
  currency: string;
  service_category: string;
  assigned_team_member: string;
  notes: string;
  status: string;
  last_login?: string | null;
  must_reset_password?: number;
  created_at: string;
}

interface OnboardingCredentials {
  userId: string;
  tempPassword: string;
  loginUrl: string;
  mustResetPassword: boolean;
}

interface SupportTicketRow {
  id: string;
  client_id: string;
  client_name: string;
  subject: string;
  category: string;
  priority: string;
  message: string;
  status: string;
  admin_reply: string;
  created_at: string;
}

export const ClientManagementView: React.FC = () => {
  const { clients: crmClients, addClient, projects } = useCrm();

  const [tab, setTab] = useState<'portal_clients' | 'support'>('portal_clients');
  const [serverClients, setServerClients] = useState<ServerClientRow[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicketRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<ServerClientRow | null>(null);
  const [createdCredentials, setCreatedCredentials] = useState<OnboardingCredentials | null>(null);
  const [copiedCreds, setCopiedCreds] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [replyTicket, setReplyTicket] = useState<SupportTicketRow | null>(null);
  const [replyForm, setReplyForm] = useState({ status: 'RESOLVED', adminReply: '' });

  const [formData, setFormData] = useState({
    companyName: '',
    contactPerson: '',
    email: '',
    phone: '',
    gstin: '',
    billingAddress: '',
    country: 'India',
    clientType: 'Indian' as ClientType,
    currency: 'INR' as CurrencyCode,
    serviceCategory: 'Strategy & Transformation',
    assignedTeamMember: 'Sarvesh',
    notes: '',
    initialPassword: '',
    forcePasswordReset: true,
  });

  const loadServerData = async () => {
    setLoading(true);
    const [cRes, sRes] = await Promise.all([
      apiFetch<{ clients: ServerClientRow[] }>('/api/admin/clients'),
      apiFetch<{ supportRequests: SupportTicketRow[] }>('/api/admin/support'),
    ]);
    if (cRes.ok && cRes.data?.clients) setServerClients(cRes.data.clients);
    if (sRes.ok && sRes.data?.supportRequests) setSupportTickets(sRes.data.supportRequests);
    setLoading(false);
  };

  useEffect(() => {
    loadServerData();
  }, []);

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!formData.companyName.trim() || !formData.email.trim() || !formData.contactPerson.trim()) {
      setFeedback({ type: 'err', text: 'Company Name, Contact Person, and Email are required.' });
      return;
    }

    const res = await apiFetch<{ client: ServerClientRow; onboardingCredentials: OnboardingCredentials }>(
      '/api/admin/clients',
      {
        method: 'POST',
        body: JSON.stringify({
          companyName: formData.companyName,
          contactPerson: formData.contactPerson,
          email: formData.email,
          phone: formData.phone,
          gstin: formData.gstin,
          billingAddress: formData.billingAddress,
          country: formData.country,
          currency: formData.currency,
          serviceCategory: formData.serviceCategory,
          assignedTeamMember: formData.assignedTeamMember,
          notes: formData.notes,
          initialPassword: formData.initialPassword,
          forcePasswordReset: formData.forcePasswordReset,
        }),
      }
    );

    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Failed to onboard client.' });
      return;
    }

    // Mirror locally in CRM context for local project/overview sync
    addClient({
      companyName: formData.companyName,
      contactPerson: formData.contactPerson,
      email: formData.email,
      phone: formData.phone,
      country: formData.country,
      address: formData.billingAddress,
      industry: formData.serviceCategory || 'Enterprise Consulting',
      clientType: formData.clientType,
      currency: formData.currency,
      assignedAccountManager: formData.assignedTeamMember,
      outstandingBalance: 0,
      notes: formData.notes,
    });

    setModalOpen(false);
    if (res.data?.onboardingCredentials) {
      setCreatedCredentials(res.data.onboardingCredentials);
      setCopiedCreds(false);
    }
    setFeedback({ type: 'ok', text: `Client ${formData.companyName} onboarded and welcome email queued.` });
    loadServerData();
  };

  const handleToggleClientStatus = async (c: ServerClientRow) => {
    const nextStatus = c.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const res = await apiFetch(`/api/admin/clients/${c.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setFeedback({ type: 'ok', text: `Client ${c.company_name} set to ${nextStatus}.` });
      loadServerData();
    } else {
      setFeedback({ type: 'err', text: res.error || 'Status update failed.' });
    }
  };

  const handleUpdateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyTicket) return;
    const res = await apiFetch(`/api/admin/support/${replyTicket.id}`, {
      method: 'PATCH',
      body: JSON.stringify(replyForm),
    });
    if (res.ok) {
      setReplyTicket(null);
      setFeedback({ type: 'ok', text: 'Support ticket updated.' });
      loadServerData();
    } else {
      setFeedback({ type: 'err', text: res.error || 'Failed to update ticket.' });
    }
  };

  const filteredClients = serverClients.filter((c) => {
    const isIndia = c.country.toLowerCase().includes('india');
    const matchesType =
      filterType === 'All' || (filterType === 'Indian' ? isIndia : !isIndia);
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      c.company_name.toLowerCase().includes(q) ||
      c.contact_name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.country.toLowerCase().includes(q) ||
      c.client_code.toLowerCase().includes(q);
    return matchesType && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#303744]">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] mb-1">
            CLIENT ONBOARDING & PORTAL ACCESS
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Client Directory & Support
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Onboard clients with isolated /client/login portal credentials, GSTIN details, and support tracking.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadServerData}
            className="flex items-center gap-1.5 px-3 py-2 text-xs bg-[#171A20] border border-[#303744] text-slate-300 rounded-lg cursor-pointer"
          >
            <RefreshCw size={13} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => {
              setFormData({
                companyName: '',
                contactPerson: '',
                email: '',
                phone: '',
                gstin: '',
                billingAddress: '',
                country: 'India',
                clientType: 'Indian',
                currency: 'INR',
                serviceCategory: 'Strategy & Transformation',
                assignedTeamMember: 'Sarvesh',
                notes: '',
                initialPassword: '',
                forcePasswordReset: true,
              });
              setModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] rounded-lg transition-colors cursor-pointer"
          >
            <Plus size={14} />
            <span>Add New Client</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-lg border text-xs flex justify-between items-center ${
            feedback.type === 'ok'
              ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-300'
              : 'bg-rose-950/30 border-rose-800/60 text-rose-300'
          }`}
        >
          <span>{feedback.text}</span>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-white cursor-pointer">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 p-1 bg-[#171A20] border border-[#303744] rounded-lg text-xs">
        <button
          onClick={() => setTab('portal_clients')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg cursor-pointer ${
            tab === 'portal_clients' ? 'bg-[#123B73] text-white font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <UserCheck size={13} />
          <span>Client Accounts ({serverClients.length})</span>
        </button>
        <button
          onClick={() => setTab('support')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg cursor-pointer ${
            tab === 'support' ? 'bg-[#123B73] text-white font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <LifeBuoy size={13} />
          <span>Support Tickets ({supportTickets.filter((t) => t.status === 'OPEN').length} open)</span>
        </button>
      </div>

      {tab === 'portal_clients' ? (
        <>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search clients by company, contact, code, email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#171A20] border border-[#303744] rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#C7A45A]"
              />
            </div>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-[#171A20] border border-[#303744] text-xs text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
            >
              <option value="All">All Jurisdictions ({serverClients.length})</option>
              <option value="Indian">Indian Clients</option>
              <option value="International">International Clients</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredClients.map((client) => (
              <div
                key={client.id}
                onClick={() => setSelectedClient(client)}
                className="bg-[#171A20] border border-[#303744] hover:border-[#C7A45A] rounded-xl p-6 flex flex-col justify-between transition-all cursor-pointer group"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-mono mb-2">
                    <span className="text-[#C7A45A] font-semibold">{client.client_code}</span>
                    <span className={client.status === 'ACTIVE' ? 'text-emerald-400' : 'text-rose-400'}>
                      {client.status}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white font-heading mb-1 group-hover:text-[#C7A45A] transition-colors">
                    {client.company_name}
                  </h3>
                  <div className="text-xs text-slate-400 mb-4">
                    {client.contact_name} · {client.country}
                  </div>

                  <div className="p-3 bg-[#08090C] rounded-lg border border-[#303744]/60 space-y-1.5 text-xs mb-4">
                    <div className="flex justify-between text-slate-400">
                      <span>Portal ID:</span>
                      <span className="text-slate-200 font-mono truncate max-w-[160px]">{client.email}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Currency:</span>
                      <span className="text-[#C7A45A] font-mono font-semibold">{client.currency}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Lead Partner:</span>
                      <span className="text-slate-200">{client.assigned_team_member || '—'}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#303744] flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleClientStatus(client);
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border text-[11px] cursor-pointer ${
                      client.status === 'ACTIVE'
                        ? 'bg-rose-950/30 border-rose-800/50 text-rose-300'
                        : 'bg-emerald-950/30 border-emerald-800/50 text-emerald-300'
                    }`}
                  >
                    {client.status === 'ACTIVE' ? <UserX size={11} /> : <UserCheck size={11} />}
                    <span>{client.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}</span>
                  </button>
                  <span className="text-[#C7A45A] font-mono">Inspect &rarr;</span>
                </div>
              </div>
            ))}
          </div>

          {!loading && filteredClients.length === 0 && (
            <div className="bg-[#171A20] border border-[#303744] rounded-xl p-12 text-center space-y-3">
              <UserCheck size={36} className="text-slate-400 mx-auto" />
              <div className="text-sm font-semibold text-white">No Client Portal Accounts Yet</div>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                All commercial records start at strict zero. Click "Add New Client" to provision a client portal login and dispatch their welcome email.
              </p>
              <button
                onClick={() => setModalOpen(true)}
                className="px-4 py-2 text-xs font-semibold bg-[#C7A45A] text-[#08090C] rounded-lg mt-2 cursor-pointer"
              >
                Onboard First Client
              </button>
            </div>
          )}

          {crmClients.length > 0 && serverClients.length === 0 && (
            <div className="text-[11px] font-mono text-slate-500">
              Note: {crmClients.length} local CRM prospect entries exist without portal logins.
            </div>
          )}
        </>
      ) : (
        <div className="bg-[#171A20] border border-[#303744] rounded-xl overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#08090C] border-b border-[#303744] text-[10px] font-mono uppercase text-slate-400">
              <tr>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Submitted</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#303744]/50">
              {supportTickets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    No support tickets submitted by clients yet.
                  </td>
                </tr>
              ) : (
                supportTickets.map((t) => (
                  <tr key={t.id}>
                    <td className="py-3 px-4 font-semibold text-white">{t.client_name}</td>
                    <td className="py-3 px-4">
                      <div className="text-slate-200">{t.subject}</div>
                      <div className="text-[11px] text-slate-400">{t.message}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-amber-300">{t.priority}</td>
                    <td className="py-3 px-4 font-mono text-emerald-400">{t.status}</td>
                    <td className="py-3 px-4 font-mono text-slate-400 tabular-nums">{t.created_at.slice(0, 10)}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setReplyTicket(t);
                          setReplyForm({ status: 'RESOLVED', adminReply: t.admin_reply || '' });
                        }}
                        className="px-2.5 py-1 text-[11px] bg-[#08090C] border border-[#303744] text-slate-200 rounded cursor-pointer"
                      >
                        Respond
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Client Dossier Modal */}
      {selectedClient && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative my-8 space-y-5">
            <button
              onClick={() => setSelectedClient(null)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
            <div>
              <div className="text-xs font-mono text-[#C7A45A] uppercase">{selectedClient.client_code}</div>
              <h2 className="text-2xl font-bold text-white font-heading">{selectedClient.company_name}</h2>
              <div className="text-xs text-slate-400 mt-1">
                {selectedClient.contact_name} · {selectedClient.country}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-[#08090C] rounded border border-[#303744]">
                <span className="text-slate-400 block text-[10px] font-mono">PORTAL LOGIN</span>
                <span className="text-white font-mono break-all">{selectedClient.email}</span>
              </div>
              <div className="p-3 bg-[#08090C] rounded border border-[#303744]">
                <span className="text-slate-400 block text-[10px] font-mono">GSTIN / TAX ID</span>
                <span className="text-white font-mono">{selectedClient.gstin || 'N/A'}</span>
              </div>
              <div className="p-3 bg-[#08090C] rounded border border-[#303744]">
                <span className="text-slate-400 block text-[10px] font-mono">LAST PORTAL LOGIN</span>
                <span className="text-slate-200 font-mono">
                  {selectedClient.last_login ? selectedClient.last_login.slice(0, 10) : 'Never'}
                </span>
              </div>
            </div>

            <div className="p-3 bg-[#08090C] rounded border border-[#303744] text-xs">
              <span className="text-slate-400 block text-[10px] font-mono mb-1">BILLING ADDRESS</span>
              <span className="text-slate-200">{selectedClient.billing_address || 'Not provided'}</span>
            </div>

            {projects.filter((p) => p.clientId === selectedClient.id).length > 0 && (
              <div className="space-y-2 text-xs">
                <div className="font-mono text-slate-400 uppercase text-[10px]">Linked CRM Projects</div>
                {projects
                  .filter((p) => p.clientId === selectedClient.id)
                  .map((p) => (
                    <div key={p.id} className="p-2.5 bg-[#08090C] border border-[#303744] rounded flex justify-between">
                      <span className="text-white">{p.projectName}</span>
                      <span className="font-mono text-emerald-400">{formatCurrency(p.contractValue, p.currency)}</span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* One-time Onboarding Credentials Modal (never shown again) */}
      {createdCredentials && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#171A20] border border-[#C7A45A] rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
              <CheckCircle2 size={18} />
              <span>Client Portal Credentials Provisioned</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              These temporary credentials were dispatched via welcome email and are shown once here. Passwords are stored strictly as scrypt hashes and cannot be retrieved later.
            </p>
            <div className="p-4 bg-[#08090C] border border-[#303744] rounded-lg font-mono space-y-2">
              <div>
                <span className="text-slate-400">Portal URL: </span>
                <span className="text-[#C7A45A]">{createdCredentials.loginUrl}</span>
              </div>
              <div>
                <span className="text-slate-400">Client Email: </span>
                <span className="text-white">{createdCredentials.userId}</span>
              </div>
              <div>
                <span className="text-slate-400">Temp Password: </span>
                <span className="text-emerald-400 font-bold">{createdCredentials.tempPassword}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    `Portal: ${createdCredentials.loginUrl}\nUser ID: ${createdCredentials.userId}\nTemporary Password: ${createdCredentials.tempPassword}`
                  );
                  setCopiedCreds(true);
                }}
                className="flex items-center gap-1.5 px-3 py-2 bg-[#081D3A] border border-[#123B73] text-white rounded-lg cursor-pointer"
              >
                <Copy size={13} />
                <span>{copiedCreds ? 'Copied' : 'Copy Credentials'}</span>
              </button>
              <button
                type="button"
                onClick={() => setCreatedCredentials(null)}
                className="px-4 py-2 bg-[#C7A45A] text-[#08090C] font-semibold rounded-lg cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Client Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-xl w-full p-6 sm:p-8 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>

            <h2 className="text-xl font-bold text-white font-heading mb-1">
              Onboard New Client
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Creates both the client organization profile and isolated /client/login credentials.
            </p>

            <form onSubmit={handleCreateClient} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Contact Person *</label>
                  <input
                    type="text"
                    required
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Login Email *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Phone</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">GSTIN / Tax ID</label>
                  <input
                    type="text"
                    value={formData.gstin}
                    onChange={(e) => setFormData({ ...formData, gstin: e.target.value.toUpperCase() })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Country</label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Currency</label>
                  <select
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value as CurrencyCode })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="AED">AED</option>
                    <option value="EUR">EUR (€)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Billing Address</label>
                <input
                  type="text"
                  value={formData.billingAddress}
                  onChange={(e) => setFormData({ ...formData, billingAddress: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-1 flex items-center gap-1">
                    <Lock size={11} className="text-[#C7A45A]" />
                    <span>Initial Password (auto-generated if blank)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Auto-generate secure password"
                    value={formData.initialPassword}
                    onChange={(e) => setFormData({ ...formData, initialPassword: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Assigned Partner</label>
                  <input
                    type="text"
                    value={formData.assignedTeamMember}
                    onChange={(e) => setFormData({ ...formData, assignedTeamMember: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.forcePasswordReset}
                  onChange={(e) => setFormData({ ...formData, forcePasswordReset: e.target.checked })}
                  className="accent-[#C7A45A]"
                />
                <span>Force password change on client&apos;s first login</span>
              </label>

              <div className="pt-4 flex justify-end gap-3 border-t border-[#303744]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-[#08090C] border border-[#303744] text-slate-300 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#C7A45A] text-[#08090C] font-semibold uppercase tracking-wider rounded-lg hover:bg-[#d5b367] cursor-pointer"
                >
                  Onboard & Email Client
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reply Support Ticket Modal */}
      {replyTicket && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-md w-full p-6 shadow-2xl relative text-xs space-y-4">
            <button
              onClick={() => setReplyTicket(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
            <h3 className="text-base font-bold text-white">{replyTicket.subject}</h3>
            <div className="p-3 bg-[#08090C] border border-[#303744] rounded text-slate-300">{replyTicket.message}</div>
            <form onSubmit={handleUpdateTicket} className="space-y-3">
              <div>
                <label className="block text-slate-300 mb-1">Status</label>
                <select
                  value={replyForm.status}
                  onChange={(e) => setReplyForm({ ...replyForm, status: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                >
                  <option value="OPEN">OPEN</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="RESOLVED">RESOLVED</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Official Response</label>
                <textarea
                  rows={3}
                  required
                  value={replyForm.adminReply}
                  onChange={(e) => setReplyForm({ ...replyForm, adminReply: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReplyTicket(null)}
                  className="px-4 py-2 bg-[#08090C] border border-[#303744] text-slate-300 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#C7A45A] text-[#08090C] font-semibold rounded-lg cursor-pointer"
                >
                  Update Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
