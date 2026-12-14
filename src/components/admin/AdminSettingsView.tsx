import React, { useEffect, useState } from 'react';
import { useCrm, formatCurrency } from '../../context/CrmContext';
import { 
  Building2, 
  CreditCard, 
  FileText, 
  ShieldCheck, 
  Bell, 
  Download, 
  Upload, 
  RotateCcw, 
  Save, 
  CheckCircle2, 
  History, 
  Users, 
  Globe2,
  Lock,
  Calendar,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { CurrencyCode } from '../../types/crm';
import { apiFetch } from '../../lib/api';

interface ServerAuditLog {
  id: string;
  actor_email: string;
  actor_role: string;
  action: string;
  module: string;
  details: string;
  ip_address: string;
  created_at: string;
}

export const AdminSettingsView: React.FC = () => {
  const { 
    settings, 
    updateSettings, 
    auditLogs, 
    exportDatabaseJSON, 
    importDatabaseJSON, 
    resetAllToZero,
    currentRole
  } = useCrm();

  const [activeSubTab, setActiveSubTab] = useState<'profile' | 'invoicing' | 'banking' | 'notifications' | 'audit' | 'backup'>('profile');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [serverAuditLogs, setServerAuditLogs] = useState<ServerAuditLog[]>([]);
  const [loadingServerLogs, setLoadingServerLogs] = useState(false);

  const [formState, setFormState] = useState({ ...settings });

  const loadServerAuditLogs = async () => {
    setLoadingServerLogs(true);
    const res = await apiFetch<{ logs: ServerAuditLog[] }>('/api/admin/audit-logs');
    if (res.ok && Array.isArray(res.data?.logs)) {
      setServerAuditLogs(res.data.logs);
    }
    setLoadingServerLogs(false);
  };

  useEffect(() => {
    if (activeSubTab === 'audit' || serverAuditLogs.length === 0) {
      loadServerAuditLogs();
    }
  }, [activeSubTab]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(formState);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const ok = importDatabaseJSON(text);
        if (ok) {
          setImportStatus('Database restored successfully from backup.');
        } else {
          setImportStatus('Invalid JSON backup file.');
        }
      } catch (err) {
        setImportStatus('Error reading backup file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-150">
      {/* Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#303744]">
        <div>
          <div className="text-xs font-mono text-[#C7A45A] uppercase tracking-wider mb-1">
            Enterprise Configuration & Controls
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white font-heading">
            Admin & Business Settings
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {saveSuccess && (
            <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium animate-in fade-in">
              <CheckCircle2 size={14} />
              <span>Settings Saved</span>
            </span>
          )}
          <button
            onClick={handleSave}
            className="px-5 py-2.5 bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] text-xs font-bold uppercase tracking-wider rounded-lg flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
          >
            <Save size={14} />
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#303744] pb-4">
        {[
          { id: 'profile', label: 'Company Profile & Address', icon: Building2 },
          { id: 'invoicing', label: 'Invoicing & Tax Rules', icon: FileText },
          { id: 'banking', label: 'Bank Details & SWIFT', icon: CreditCard },
          { id: 'notifications', label: 'Automated Alerts', icon: Bell },
          { id: 'audit', label: 'Financial Audit Trail', icon: History, count: auditLogs.length + serverAuditLogs.length },
          { id: 'backup', label: 'Data Export & Reset', icon: Download },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#081D3A] text-[#C7A45A] border border-[#C7A45A]/40'
                  : 'bg-[#171A20] text-slate-400 hover:text-white border border-[#303744]'
              }`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className="ml-1 text-[10px] font-mono px-1.5 py-0.5 rounded-sm bg-[#08090C] text-slate-300 tabular-nums">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Content Panels */}
      {activeSubTab === 'profile' && (
        <div className="bg-[#171A20] border border-[#303744] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#303744] pb-4">
            <h3 className="text-base font-bold text-white">Company Identity & Operating Details</h3>
            <p className="text-xs text-slate-400 mt-1">
              These details appear on client proposals, statements of work, and official corporate documentation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Brand Name
              </label>
              <input
                type="text"
                value={formState.companyName}
                onChange={(e) => setFormState({ ...formState, companyName: e.target.value })}
                className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-4 py-2.5 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Statutory / Legal Entity Name
              </label>
              <input
                type="text"
                value={formState.legalName}
                onChange={(e) => setFormState({ ...formState, legalName: e.target.value })}
                className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-4 py-2.5 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Brand Tagline
              </label>
              <input
                type="text"
                value={formState.brandTagline}
                onChange={(e) => setFormState({ ...formState, brandTagline: e.target.value })}
                className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-4 py-2.5 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Website URL
              </label>
              <input
                type="text"
                value={formState.websiteUrl}
                onChange={(e) => setFormState({ ...formState, websiteUrl: e.target.value })}
                className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-4 py-2.5 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Official Business Email
              </label>
              <input
                type="email"
                value={formState.contactEmail}
                onChange={(e) => setFormState({ ...formState, contactEmail: e.target.value })}
                className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-4 py-2.5 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Official Phone / WhatsApp
              </label>
              <input
                type="text"
                value={formState.contactPhone}
                onChange={(e) => setFormState({ ...formState, contactPhone: e.target.value })}
                className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-4 py-2.5 text-xs text-white"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#303744]">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
              Registered Corporate Address
            </label>
            <input
              type="text"
              value={formState.registeredAddress}
              onChange={(e) => setFormState({ ...formState, registeredAddress: e.target.value })}
              className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-4 py-2.5 text-xs text-white mb-3"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="City & State"
                value={formState.city}
                onChange={(e) => setFormState({ ...formState, city: e.target.value })}
                className="bg-[#08090C] border border-[#303744] rounded-lg px-4 py-2.5 text-xs text-white"
              />
              <input
                type="text"
                placeholder="Country"
                value={formState.country}
                onChange={(e) => setFormState({ ...formState, country: e.target.value })}
                className="bg-[#08090C] border border-[#303744] rounded-lg px-4 py-2.5 text-xs text-white"
              />
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'invoicing' && (
        <div className="bg-[#171A20] border border-[#303744] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#303744] pb-4">
            <h3 className="text-base font-bold text-white">Invoicing, Tax & Financial Year</h3>
            <p className="text-xs text-slate-400 mt-1">
              Configure automated numbering sequence, tax regulations, and standard settlement terms.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Invoice Number Prefix
              </label>
              <input
                type="text"
                value={formState.invoicePrefix}
                onChange={(e) => setFormState({ ...formState, invoicePrefix: e.target.value })}
                className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-4 py-2.5 text-xs text-white font-mono"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Generates numbers like: <span className="font-mono text-white">{formState.invoicePrefix}-2026-001</span>
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Default Currency
              </label>
              <select
                value={formState.defaultCurrency}
                onChange={(e) => setFormState({ ...formState, defaultCurrency: e.target.value as CurrencyCode })}
                className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-4 py-2.5 text-xs text-white"
              >
                <option value="INR">INR (₹) — Indian Rupee (Domestic Reporting)</option>
                <option value="USD">USD ($) — US Dollar</option>
                <option value="GBP">GBP (£) — British Pound</option>
                <option value="EUR">EUR (€) — Euro</option>
                <option value="AED">AED — UAE Dirham</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                GSTIN / Tax ID
              </label>
              <input
                type="text"
                value={formState.gstNumber}
                onChange={(e) => setFormState({ ...formState, gstNumber: e.target.value })}
                className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-4 py-2.5 text-xs text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Permanent Account Number (PAN)
              </label>
              <input
                type="text"
                value={formState.panNumber}
                onChange={(e) => setFormState({ ...formState, panNumber: e.target.value })}
                className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-4 py-2.5 text-xs text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Standard Domestic GST Rate (%)
              </label>
              <input
                type="number"
                value={18}
                readOnly
                aria-readonly="true"
                title="GST is fixed at 18%"
                className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-4 py-2.5 text-xs text-slate-400 cursor-not-allowed"
              />
              <p className="text-[10px] text-[#C7A45A] mt-1">GST is fixed at 18%.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Financial Year Cycle
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={formState.financialYearStart}
                  onChange={(e) => setFormState({ ...formState, financialYearStart: e.target.value })}
                  placeholder="Start (e.g. April 01)"
                  className="bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={formState.financialYearEnd}
                  onChange={(e) => setFormState({ ...formState, financialYearEnd: e.target.value })}
                  placeholder="End (e.g. March 31)"
                  className="bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#303744]">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
              Default Payment Terms (Printed on Invoices)
            </label>
            <input
              type="text"
              value={formState.defaultPaymentTerms}
              onChange={(e) => setFormState({ ...formState, defaultPaymentTerms: e.target.value })}
              className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-4 py-2.5 text-xs text-white"
            />
          </div>
        </div>
      )}

      {activeSubTab === 'banking' && (
        <div className="bg-[#171A20] border border-[#303744] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#303744] pb-4">
            <h3 className="text-base font-bold text-white">Bank Details & Wire Settlement</h3>
            <p className="text-xs text-slate-400 mt-1">
              Printed on all invoices for domestic NEFT/RTGS and international SWIFT cross-border payments.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Bank Name
              </label>
              <input
                type="text"
                value={formState.bankName}
                onChange={(e) => setFormState({ ...formState, bankName: e.target.value })}
                className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-4 py-2.5 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Beneficiary Name / Account Title
              </label>
              <input
                type="text"
                value={formState.bankBeneficiary}
                onChange={(e) => setFormState({ ...formState, bankBeneficiary: e.target.value })}
                className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-4 py-2.5 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Bank Account Number (IBAN / Current Account)
              </label>
              <input
                type="text"
                value={formState.bankAccountNumber}
                onChange={(e) => setFormState({ ...formState, bankAccountNumber: e.target.value })}
                className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-4 py-2.5 text-xs text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                IFSC Code (Domestic Indian Settlement)
              </label>
              <input
                type="text"
                value={formState.bankIfscCode}
                onChange={(e) => setFormState({ ...formState, bankIfscCode: e.target.value })}
                className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-4 py-2.5 text-xs text-white font-mono uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                SWIFT / BIC Code (International Wires)
              </label>
              <input
                type="text"
                value={formState.bankSwiftBic}
                onChange={(e) => setFormState({ ...formState, bankSwiftBic: e.target.value })}
                className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-4 py-2.5 text-xs text-white font-mono uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Branch Location
              </label>
              <input
                type="text"
                value={formState.bankBranch}
                onChange={(e) => setFormState({ ...formState, bankBranch: e.target.value })}
                className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-4 py-2.5 text-xs text-white"
              />
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'notifications' && (
        <div className="bg-[#171A20] border border-[#303744] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#303744] pb-4">
            <h3 className="text-base font-bold text-white">Automated Notifications & Triggers</h3>
            <p className="text-xs text-slate-400 mt-1">
              Select which operational events trigger alerts in the executive dashboard and simulated email dispatches.
            </p>
          </div>

          <div className="space-y-4">
            {[
              {
                key: 'notifyOnNewLead',
                title: 'New Website Inquiries & Form Leads',
                desc: 'Alert immediately when a prospect submits a consultation request or custom scope brief.',
              },
              {
                key: 'notifyOnMeetingBooked',
                title: 'Consultation Calendar Bookings',
                desc: 'Alert immediately when an Indian or international prospect schedules a meeting in their timezone.',
              },
              {
                key: 'notifyOnProposalExpiry',
                title: 'Proposal Expiry & Follow-up Reminders',
                desc: 'Alert 48 hours prior to proposal expiration date for proactive client touchpoint.',
              },
              {
                key: 'notifyOnInvoiceDue',
                title: 'Invoice Due Dates & Dispatch',
                desc: 'Alert when milestone invoices are issued or when payment due date approaches.',
              },
              {
                key: 'notifyOnPaymentReceived',
                title: 'Payment Settlement Confirmation',
                desc: 'Alert when client settlements or wire transfers are confirmed and recorded.',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-start gap-4 p-4 rounded-lg bg-[#08090C] border border-[#303744] cursor-pointer hover:border-[#C7A45A]/40 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={(formState as any)[item.key]}
                  onChange={(e) => setFormState({ ...formState, [item.key]: e.target.checked })}
                  className="mt-1 w-4 h-4 rounded text-[#C7A45A] focus:ring-[#C7A45A] bg-[#171A20] border-[#303744]"
                />
                <div>
                  <div className="text-xs font-semibold text-white">{item.title}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{item.desc}</div>
                </div>
              </label>
            ))}
          </div>
        </div>
      )}

      {activeSubTab === 'audit' && (
        <div className="space-y-6">
          {/* Persisted SQLite Server Audit Ledger */}
          <div className="bg-[#171A20] border border-[#303744] rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#303744] pb-4">
              <div>
                <h3 className="text-base font-bold text-white">
                  Backend Security, Auth & Financial Audit Ledger
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Server-persisted audit stream capturing authentication events, Razorpay verifications, orders, quotations, and role updates.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  Entries: {serverAuditLogs.length}
                </span>
                <button
                  type="button"
                  onClick={loadServerAuditLogs}
                  disabled={loadingServerLogs}
                  className="px-3 py-1.5 bg-[#08090C] hover:bg-[#303744] border border-[#303744] text-xs text-slate-200 rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw size={12} className={loadingServerLogs ? 'animate-spin' : ''} />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            {serverAuditLogs.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <ShieldCheck size={24} className="text-slate-400 mx-auto" />
                <p className="text-xs text-slate-300">No server audit events recorded yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#303744] text-[10px] font-mono text-slate-400 uppercase">
                      <th className="pb-3 pr-3">Timestamp</th>
                      <th className="pb-3 pr-3">Actor / Role</th>
                      <th className="pb-3 pr-3">Module</th>
                      <th className="pb-3 pr-3">Action</th>
                      <th className="pb-3 pr-3">Details</th>
                      <th className="pb-3 text-right">IP Address</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#303744]/40 font-mono">
                    {serverAuditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-[#08090C]/50 transition-colors">
                        <td className="py-3 pr-3 text-slate-400 text-[11px] tabular-nums whitespace-nowrap">
                          {new Date(log.created_at).toLocaleString()}
                        </td>
                        <td className="py-3 pr-3 font-sans">
                          <div className="text-white font-medium text-xs">{log.actor_email || 'System'}</div>
                          <div className="text-[10px] font-mono text-[#C7A45A]">{log.actor_role}</div>
                        </td>
                        <td className="py-3 pr-3">
                          <span className="px-2 py-0.5 rounded-sm bg-[#081D3A] text-[#C7A45A] text-[10px]">
                            {log.module}
                          </span>
                        </td>
                        <td className="py-3 pr-3 text-slate-200 text-[11px] whitespace-nowrap">
                          {log.action}
                        </td>
                        <td className="py-3 pr-3 font-sans text-slate-400 text-[11px] max-w-xs truncate" title={log.details}>
                          {log.details}
                        </td>
                        <td className="py-3 text-right text-slate-400 text-[11px] tabular-nums whitespace-nowrap">
                          {log.ip_address || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Local Workspace Audit Trail */}
          <div className="bg-[#171A20] border border-[#303744] rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#303744] pb-4">
              <div>
                <h3 className="text-base font-bold text-white">Local CRM & Treasury Audit Trail</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Operational log tracking local financial entries, client updates, and administrative actions.
                </p>
              </div>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                Entries: {auditLogs.length}
              </span>
            </div>

            {auditLogs.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <History size={24} className="text-slate-400 mx-auto" />
                <p className="text-xs text-slate-300">No local CRM audit logs recorded yet.</p>
                <p className="text-[11px] text-slate-400">
                  Any action—creating leads, invoicing, logging expenses, recording payments—is timestamped automatically.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#303744] text-[10px] font-mono text-slate-400 uppercase">
                      <th className="pb-3">Timestamp</th>
                      <th className="pb-3">Actor / Role</th>
                      <th className="pb-3">Module</th>
                      <th className="pb-3">Action</th>
                      <th className="pb-3">Details</th>
                      <th className="pb-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#303744]/40 font-mono">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-[#08090C]/50 transition-colors">
                        <td className="py-3 text-slate-400 text-[11px] whitespace-nowrap">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                        <td className="py-3 font-sans text-white font-medium">
                          {log.actor}
                        </td>
                        <td className="py-3">
                          <span className="px-2 py-0.5 rounded-sm bg-[#081D3A] text-[#C7A45A] text-[10px]">
                            {log.module}
                          </span>
                        </td>
                        <td className="py-3 font-sans text-slate-300">
                          {log.action}
                        </td>
                        <td className="py-3 font-sans text-slate-400 text-[11px] max-w-xs truncate">
                          {log.details}
                        </td>
                        <td className="py-3 text-right text-white font-bold tabular-nums">
                          {log.amount !== undefined ? formatCurrency(log.amount, log.currency || 'INR') : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {activeSubTab === 'backup' && (
        <div className="space-y-6">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl p-6 sm:p-8 space-y-6">
            <div className="border-b border-[#303744] pb-4">
              <h3 className="text-base font-bold text-white">Database Backup & Recovery</h3>
              <p className="text-xs text-slate-400 mt-1">
                Export full JSON snapshots of leads, clients, invoices, projects, and financials for offline safekeeping.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 bg-[#08090C] border border-[#303744] rounded-xl space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-white">
                  <Download size={16} className="text-[#C7A45A]" />
                  <span>Download Full Data Backup (JSON)</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Export complete records of CRM prospects, client roster, ongoing engagements, milestone invoices, and expenses.
                </p>
                <button
                  onClick={exportDatabaseJSON}
                  className="px-4 py-2 bg-[#171A20] hover:bg-[#303744] text-white border border-[#303744] text-xs font-semibold rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Download size={13} />
                  <span>Export atlas_consultants_backup.json</span>
                </button>
              </div>

              <div className="p-5 bg-[#08090C] border border-[#303744] rounded-xl space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-white">
                  <Upload size={16} className="text-[#C7A45A]" />
                  <span>Restore Database from Backup</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Upload an existing Atlas Consultants JSON snapshot to restore operational data into local persistent storage.
                </p>
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#171A20] hover:bg-[#303744] text-white border border-[#303744] text-xs font-semibold rounded-lg transition-colors cursor-pointer">
                  <Upload size={13} />
                  <span>Choose JSON File</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
                {importStatus && (
                  <p className="text-[11px] text-[#C7A45A] font-mono">{importStatus}</p>
                )}
              </div>
            </div>
          </div>

          {/* Reset All to Zero Card */}
          <div className="bg-[#171A20] border border-rose-500/30 rounded-xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
                <RotateCcw size={20} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Zero Data Factory Reset</h3>
                <p className="text-xs text-slate-400">
                  Reset all operational records (Leads, Clients, Invoices, Expenses, Projects) back to strict ZERO.
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Use this to verify the zero-start requirement. Atlas Consultants initializes with 0 revenue, 0 clients, and 0 invoices.
            </p>

            <button
              onClick={resetAllToZero}
              className="px-5 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
            >
              Reset All Operational Data to Strict Zero
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
