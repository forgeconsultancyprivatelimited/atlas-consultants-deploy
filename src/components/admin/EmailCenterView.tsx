import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { Clock, CreditCard, Mail, PenSquare, RefreshCw, RotateCcw, Send, ShieldCheck, X } from 'lucide-react';
import { ComposeEmailPanel } from './ComposeEmailPanel';

interface EmailTemplateRow {
  id: string;
  code: string;
  name: string;
  subject: string;
  body_html: string;
  is_active: number;
  updated_at: string;
}

interface EmailLogRow {
  id: string;
  event_type: string;
  recipient: string;
  subject: string;
  status: string;
  retry_count: number;
  error: string;
  sent_at?: string;
  created_at: string;
}

interface SettingsPayload {
  razorpay: {
    mode: 'test' | 'live';
    keyId: string;
    isConfigured: boolean;
    webhookConfigured: boolean;
    keyTypeMismatch: boolean;
  };
  email: {
    provider: 'sandbox' | 'smtp';
    smtpHost: string;
    smtpPort: number;
    smtpSecure: boolean;
    smtpUser: string;
    smtpFrom: string;
    supportEmail: string;
    smtpPassConfigured: boolean;
  };
  reminders: {
    enabled: boolean;
    offsetsDays: number[];
  };
}

export const EmailCenterView: React.FC = () => {
  const { hasPermission } = useAuth();
  const canEditEmail = hasPermission('settings:email');
  const canEditRazorpay = hasPermission('settings:razorpay');
  const canEditReminders = hasPermission('settings:system');

  const [tab, setTab] = useState<'compose' | 'logs' | 'templates' | 'gateway'>('compose');
  const [logs, setLogs] = useState<EmailLogRow[]>([]);
  const [templates, setTemplates] = useState<EmailTemplateRow[]>([]);
  const [settingsData, setSettingsData] = useState<SettingsPayload | null>(null);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplateRow | null>(null);
  const [tplForm, setTplForm] = useState({ subject: '', bodyHtml: '', isActive: true });
  const [smtpForm, setSmtpForm] = useState({
    provider: 'sandbox',
    smtpHost: '',
    smtpPort: 587,
    smtpSecure: false,
    smtpUser: '',
    smtpPass: '',
    smtpFrom: 'Atlas Consultants <no-reply@atlasconsultants.com>',
    supportEmail: 'enquiries@atlasconsultants.com',
  });
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadAll = async () => {
    const [lRes, tRes, sRes] = await Promise.all([
      apiFetch<{ logs: EmailLogRow[] }>('/api/admin/email-logs'),
      apiFetch<{ templates: EmailTemplateRow[] }>('/api/admin/email-templates'),
      apiFetch<SettingsPayload>('/api/admin/settings'),
    ]);
    if (lRes.ok && lRes.data?.logs) setLogs(lRes.data.logs);
    if (tRes.ok && tRes.data?.templates) setTemplates(tRes.data.templates);
    if (sRes.ok && sRes.data) {
      setSettingsData(sRes.data);
      setSmtpForm({
        provider: sRes.data.email.provider,
        smtpHost: sRes.data.email.smtpHost,
        smtpPort: sRes.data.email.smtpPort,
        smtpSecure: sRes.data.email.smtpSecure,
        smtpUser: sRes.data.email.smtpUser,
        smtpPass: '',
        smtpFrom: sRes.data.email.smtpFrom,
        supportEmail: sRes.data.email.supportEmail,
      });
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleRetryLog = async (id: string) => {
    const res = await apiFetch<{ status?: string }>(`/api/admin/email-logs/${id}/retry`, { method: 'POST' });
    setFeedback(res.ok ? `Retry status: ${res.data?.status || 'SENT'}` : res.error || 'Retry failed.');
    loadAll();
  };

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTemplate) return;
    const res = await apiFetch(`/api/admin/email-templates/${editingTemplate.id}`, {
      method: 'PATCH',
      body: JSON.stringify(tplForm),
    });
    if (res.ok) {
      setEditingTemplate(null);
      setFeedback('Email template updated.');
      loadAll();
    } else {
      setFeedback(res.error || 'Template update failed.');
    }
  };

  const handleSwitchRazorpayMode = async (mode: 'test' | 'live') => {
    const res = await apiFetch<{ ok: boolean; mode: string }>('/api/admin/settings/razorpay', {
      method: 'PATCH',
      body: JSON.stringify({ mode }),
    });
    if (res.ok) {
      setFeedback(`Razorpay gateway mode switched to ${mode.toUpperCase()}.`);
      loadAll();
    } else {
      setFeedback(res.error || 'Unauthorized or failed to switch mode.');
    }
  };

  const handleSaveSmtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch('/api/admin/settings/email', {
      method: 'PATCH',
      body: JSON.stringify(smtpForm),
    });
    setFeedback(res.ok ? 'Email transport settings updated.' : res.error || 'Failed to update settings.');
    if (res.ok) loadAll();
  };

  const handleRunReminders = async () => {
    const res = await apiFetch<{ remindersSent: number }>('/api/admin/invoices/run-reminders', { method: 'POST' });
    if (res.ok) {
      setFeedback(`Invoice reminder scan complete. Dispatched ${res.data?.remindersSent || 0} reminders.`);
      loadAll();
    } else {
      setFeedback(res.error || 'Failed to run reminder sweep.');
    }
  };

  const handleToggleReminders = async () => {
    if (!settingsData) return;
    const res = await apiFetch('/api/admin/settings/reminders', {
      method: 'PATCH',
      body: JSON.stringify({
        enabled: !settingsData.reminders.enabled,
        offsetsDays: settingsData.reminders.offsetsDays,
      }),
    });
    if (res.ok) {
      setFeedback(`Automated invoice reminders ${!settingsData.reminders.enabled ? 'enabled' : 'paused'}.`);
      loadAll();
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#303744]">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] mb-1">
            COMMUNICATIONS & GATEWAY ENGINE
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Email Center, Templates & Razorpay Environment
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Automated transactional templates, dispatch audit logs, invoice due reminders, and Test/Live Razorpay separation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRunReminders}
            className="flex items-center gap-1.5 px-3 py-2 text-xs bg-[#081D3A] border border-[#123B73] text-white rounded-lg cursor-pointer"
          >
            <Send size={13} />
            <span>Run Invoice Reminders Now</span>
          </button>
          <button
            onClick={loadAll}
            className="flex items-center gap-1.5 px-3 py-2 text-xs bg-[#171A20] border border-[#303744] text-slate-300 rounded-lg cursor-pointer"
          >
            <RefreshCw size={13} />
            <span>Refresh</span>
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

      <div className="flex items-center gap-2 p-1 bg-[#171A20] border border-[#303744] rounded-lg text-xs">
        <button
          onClick={() => setTab('compose')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg cursor-pointer ${
            tab === 'compose' ? 'bg-[#123B73] text-white font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <PenSquare size={13} />
          <span>Compose Email</span>
        </button>
        <button
          onClick={() => setTab('logs')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg cursor-pointer ${
            tab === 'logs' ? 'bg-[#123B73] text-white font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Mail size={13} />
          <span>Email Delivery Logs ({logs.length})</span>
        </button>
        <button
          onClick={() => setTab('templates')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg cursor-pointer ${
            tab === 'templates' ? 'bg-[#123B73] text-white font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Clock size={13} />
          <span>Transactional Templates ({templates.length})</span>
        </button>
        <button
          onClick={() => setTab('gateway')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg cursor-pointer ${
            tab === 'gateway' ? 'bg-[#123B73] text-white font-semibold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <CreditCard size={13} />
          <span>Razorpay Mode & SMTP Config</span>
        </button>
      </div>

      {tab === 'compose' && <ComposeEmailPanel onSent={() => { /* logs refresh on next visit */ }} />}

      {tab === 'logs' && (
        <div className="bg-[#171A20] border border-[#303744] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#08090C] border-b border-[#303744] text-[10px] font-mono uppercase text-slate-400">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Event</th>
                  <th className="py-3 px-4">Recipient</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Retry</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#303744]/50">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      No automated emails have been triggered yet.
                    </td>
                  </tr>
                ) : (
                  logs.map((l) => (
                    <tr key={l.id} className="hover:bg-[#08090C]/40">
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-400 tabular-nums">
                        {new Date(l.created_at).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 font-mono text-[#C7A45A]">{l.event_type}</td>
                      <td className="py-3 px-4 text-slate-200 font-mono">{l.recipient}</td>
                      <td className="py-3 px-4 text-white">{l.subject}</td>
                      <td className="py-3 px-4 font-mono text-[11px]">
                        <span
                          className={
                            l.status === 'SENT'
                              ? 'text-emerald-400'
                              : l.status === 'FAILED'
                              ? 'text-rose-400'
                              : 'text-amber-300'
                          }
                        >
                          {l.status} ({(l.retry_count || 0) + 1}x)
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {l.status === 'FAILED' && (
                          <button
                            onClick={() => handleRetryLog(l.id)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] bg-[#08090C] border border-[#303744] text-amber-300 rounded cursor-pointer"
                          >
                            <RotateCcw size={11} />
                            <span>Retry</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {templates.map((t) => (
            <div key={t.id} className="bg-[#171A20] border border-[#303744] rounded-xl p-5 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-[11px] text-[#C7A45A]">{t.code}</span>
                  <span className={`font-mono text-[11px] ${t.is_active ? 'text-emerald-400' : 'text-slate-500'}`}>
                    {t.is_active ? 'ACTIVE' : 'PAUSED'}
                  </span>
                </div>
                <div className="text-sm font-bold text-white">{t.name}</div>
                <div className="text-xs text-slate-300 mt-1">Subject: {t.subject}</div>
              </div>
              {canEditEmail && (
                <button
                  onClick={() => {
                    setEditingTemplate(t);
                    setTplForm({ subject: t.subject, bodyHtml: t.body_html, isActive: Boolean(t.is_active) });
                  }}
                  className="self-start px-3 py-1.5 text-xs bg-[#08090C] border border-[#303744] hover:border-[#C7A45A] text-slate-200 rounded cursor-pointer"
                >
                  Edit Template
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'gateway' && settingsData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Razorpay Mode Panel */}
          <div className="bg-[#171A20] border border-[#303744] rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#303744] pb-3">
              <div>
                <div className="text-[11px] font-mono uppercase text-[#C7A45A]">RAZORPAY SERVER ENVIRONMENT</div>
                <h3 className="text-lg font-bold text-white">Test vs Live Separation</h3>
              </div>
              <ShieldCheck size={20} className="text-emerald-400" />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 bg-[#08090C] border border-[#303744] rounded-lg">
                <span className="text-[10px] text-slate-400 block">ACTIVE MODE</span>
                <span className="text-white font-bold uppercase">{settingsData.razorpay.mode}</span>
              </div>
              <div className="p-3 bg-[#08090C] border border-[#303744] rounded-lg">
                <span className="text-[10px] text-slate-400 block">WEBHOOK SECRET</span>
                <span className={settingsData.razorpay.webhookConfigured ? 'text-emerald-400' : 'text-rose-400'}>
                  {settingsData.razorpay.webhookConfigured ? 'VERIFIED ON SERVER' : 'MISSING'}
                </span>
              </div>
            </div>

            <div className="p-3 bg-[#08090C] border border-[#303744] rounded-lg text-xs font-mono space-y-1">
              <div className="text-[10px] text-slate-400">PUBLIC KEY ID (SAFE FOR CHECKOUT)</div>
              <div className="text-slate-200 break-all">{settingsData.razorpay.keyId || 'Not configured'}</div>
              <div className="text-[10px] text-slate-500 pt-1">
                RAZORPAY_KEY_SECRET and RAZORPAY_WEBHOOK_SECRET remain strictly server-side and are never transmitted to clients.
              </div>
            </div>

            {canEditRazorpay ? (
              <div className="flex gap-3">
                <button
                  onClick={() => handleSwitchRazorpayMode('test')}
                  className={`flex-1 py-2.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    settingsData.razorpay.mode === 'test'
                      ? 'bg-[#C7A45A] text-[#08090C] border-[#C7A45A]'
                      : 'bg-[#08090C] text-slate-300 border-[#303744]'
                  }`}
                >
                  Use TEST Mode
                </button>
                <button
                  onClick={() => handleSwitchRazorpayMode('live')}
                  className={`flex-1 py-2.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    settingsData.razorpay.mode === 'live'
                      ? 'bg-emerald-600 text-white border-emerald-500'
                      : 'bg-[#08090C] text-slate-300 border-[#303744]'
                  }`}
                >
                  Use LIVE Mode
                </button>
              </div>
            ) : (
              <div className="text-xs text-amber-300 font-mono">
                Gateway environment switching requires SUPER_ADMIN or CFO authorization.
              </div>
            )}

            {/* Reminder schedule toggle */}
            <div className="pt-4 border-t border-[#303744] flex items-center justify-between text-xs">
              <div>
                <div className="font-semibold text-white">Automated Invoice Due Reminders</div>
                <div className="text-slate-400 font-mono text-[11px]">
                  Offsets: {settingsData.reminders.offsetsDays.join(', ')} days relative to due date
                </div>
              </div>
              {canEditReminders && (
                <button
                  onClick={handleToggleReminders}
                  className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                    settingsData.reminders.enabled
                      ? 'bg-emerald-950/60 border border-emerald-800 text-emerald-300'
                      : 'bg-[#08090C] border border-[#303744] text-slate-400'
                  }`}
                >
                  {settingsData.reminders.enabled ? 'Enabled' : 'Paused'}
                </button>
              )}
            </div>
          </div>

          {/* SMTP Config */}
          <form onSubmit={handleSaveSmtp} className="bg-[#171A20] border border-[#303744] rounded-xl p-6 space-y-4 text-xs">
            <div className="border-b border-[#303744] pb-3">
              <div className="text-[11px] font-mono uppercase text-[#C7A45A]">EMAIL DISPATCH TRANSPORT</div>
              <h3 className="text-lg font-bold text-white">SMTP / Transactional Mailer</h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 mb-1">Provider Mode</label>
                <select
                  value={smtpForm.provider}
                  onChange={(e) => setSmtpForm({ ...smtpForm, provider: e.target.value })}
                  disabled={!canEditEmail}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                >
                  <option value="sandbox">Internal Sandbox Log</option>
                  <option value="smtp">Production SMTP Server</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 mb-1">From Header</label>
                <input
                  type="text"
                  value={smtpForm.smtpFrom}
                  onChange={(e) => setSmtpForm({ ...smtpForm, smtpFrom: e.target.value })}
                  disabled={!canEditEmail}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block text-slate-300 mb-1">SMTP Host</label>
                <input
                  type="text"
                  placeholder="smtp.sendgrid.net"
                  value={smtpForm.smtpHost}
                  onChange={(e) => setSmtpForm({ ...smtpForm, smtpHost: e.target.value })}
                  disabled={!canEditEmail}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Port</label>
                <input
                  type="number"
                  value={smtpForm.smtpPort}
                  onChange={(e) => setSmtpForm({ ...smtpForm, smtpPort: Number(e.target.value) })}
                  disabled={!canEditEmail}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 mb-1">SMTP User</label>
                <input
                  type="text"
                  value={smtpForm.smtpUser}
                  onChange={(e) => setSmtpForm({ ...smtpForm, smtpUser: e.target.value })}
                  disabled={!canEditEmail}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">SMTP Password</label>
                <input
                  type="password"
                  placeholder={settingsData.email.smtpPassConfigured ? '•••••••• (Configured)' : 'Enter secret'}
                  value={smtpForm.smtpPass}
                  onChange={(e) => setSmtpForm({ ...smtpForm, smtpPass: e.target.value })}
                  disabled={!canEditEmail}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
            </div>

            {canEditEmail && (
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#C7A45A] text-[#08090C] font-semibold rounded-lg cursor-pointer"
                >
                  Save Mail Configuration
                </button>
              </div>
            )}
          </form>
        </div>
      )}

      {/* Template Modal */}
      {editingTemplate && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-lg w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setEditingTemplate(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
            <div className="text-[11px] font-mono text-[#C7A45A] mb-1">{editingTemplate.code}</div>
            <h2 className="text-lg font-bold text-white font-heading mb-4">{editingTemplate.name}</h2>
            <form onSubmit={handleSaveTemplate} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={tplForm.subject}
                  onChange={(e) => setTplForm({ ...tplForm, subject: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">HTML Body (supports &#123;&#123;variable&#125;&#125; tokens)</label>
                <textarea
                  rows={6}
                  required
                  value={tplForm.bodyHtml}
                  onChange={(e) => setTplForm({ ...tplForm, bodyHtml: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={tplForm.isActive}
                  onChange={(e) => setTplForm({ ...tplForm, isActive: e.target.checked })}
                  className="accent-[#C7A45A]"
                />
                <span>Template Active</span>
              </label>
              <div className="pt-3 border-t border-[#303744] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingTemplate(null)}
                  className="px-4 py-2 bg-[#08090C] border border-[#303744] text-slate-300 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#C7A45A] text-[#08090C] font-semibold rounded-lg cursor-pointer"
                >
                  Save Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
