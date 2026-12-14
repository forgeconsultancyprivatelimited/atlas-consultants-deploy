import React, { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

interface Contacts {
  clients: Array<{ id: string; company_name: string; contact_name: string; email: string }>;
  team: Array<{ name: string; email: string; role: string }>;
}

const SNIPPETS: Array<{ label: string; subject: string; body: string }> = [
  {
    label: 'Introduction',
    subject: 'Introduction from Atlas Consultants',
    body: 'Hello,\n\nThank you for your interest in Atlas Consultants. We help businesses with strategy, creativity and transformation.\n\nI would be glad to understand your goals and share how we can help. Could we schedule a short call this week?\n\nWarm regards,',
  },
  {
    label: 'Follow-up',
    subject: 'Following up on our conversation',
    body: 'Hello,\n\nI am following up on our recent conversation. Please let me know if you have any questions or if there is anything more I can share.\n\nWarm regards,',
  },
  {
    label: 'Proposal sent',
    subject: 'Your proposal from Atlas Consultants',
    body: 'Hello,\n\nPlease find the details of our proposal below. I am happy to walk you through the scope and timelines on a call.\n\nWarm regards,',
  },
];

export const ComposeEmailPanel: React.FC<{ onSent?: () => void }> = ({ onSent }) => {
  const { user } = useAuth() as any;
  const [contacts, setContacts] = useState<Contacts>({ clients: [], team: [] });
  const [to, setTo] = useState('');
  const [cc, setCc] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'warn' | 'error'; text: string } | null>(null);

  useEffect(() => {
    apiFetch<Contacts>('/api/admin/email/contacts').then((res) => {
      if (res.ok && res.data) setContacts(res.data);
    });
  }, []);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setSending(true);
    const res = await apiFetch<{ results: Array<{ status: string }>; sandbox: boolean; failed: number }>('/api/admin/email/send', {
      method: 'POST',
      body: JSON.stringify({ to, cc, subject, body }),
    });
    setSending(false);
    if (!res.ok || !res.data) {
      setNotice({ kind: 'error', text: res.error || 'Could not send the email.' });
      return;
    }
    if (res.data.failed > 0) {
      setNotice({ kind: 'error', text: `${res.data.failed} email(s) failed to deliver. Check the Delivery Logs tab.` });
    } else if (res.data.sandbox) {
      setNotice({
        kind: 'warn',
        text: 'Recorded, but NOT delivered: email sending (SMTP) is not set up yet. Add your SMTP details in the "Razorpay Mode & SMTP Config" tab.',
      });
    } else {
      setNotice({ kind: 'ok', text: 'Email sent. Replies will arrive in your own mailbox.' });
      setTo('');
      setCc('');
      setSubject('');
      setBody('');
    }
    onSent?.();
  };

  const name = user?.name || 'You';
  const email = user?.email || '';

  return (
    <form onSubmit={send} className="bg-[#171A20] border border-[#303744] rounded-xl p-5 space-y-4 text-xs">
      <datalist id="mail-contacts">
        {contacts.clients.map((c) => (
          <option key={c.id} value={c.email}>{`${c.company_name} (${c.contact_name})`}</option>
        ))}
        {contacts.team.map((t) => (
          <option key={t.email} value={t.email}>{`${t.name} (${t.role})`}</option>
        ))}
      </datalist>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-slate-400">Quick start:</span>
        {SNIPPETS.map((sn) => (
          <button
            type="button"
            key={sn.label}
            onClick={() => {
              setSubject(sn.subject);
              setBody(`${sn.body}\n${name}`);
            }}
            className="px-3 py-1.5 bg-[#08090C] border border-[#303744] hover:border-[#C7A45A]/50 text-slate-200 rounded-full cursor-pointer"
          >
            {sn.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-[64px_1fr] items-center gap-x-3 gap-y-3">
        <label className="text-slate-400">From</label>
        <div className="px-3 py-2 bg-[#08090C] border border-[#303744] rounded-lg text-slate-300">
          {name} via Atlas Consultants <span className="text-slate-500">· replies go to {email}</span>
        </div>

        <label className="text-slate-400" htmlFor="mail-to">To</label>
        <input
          id="mail-to"
          list="mail-contacts"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          required
          placeholder="client@company.com (separate several with commas)"
          className="px-3 py-2 bg-[#08090C] border border-[#303744] rounded-lg text-white focus:outline-none focus:border-[#C7A45A]"
        />

        <label className="text-slate-400" htmlFor="mail-cc">Cc</label>
        <input
          id="mail-cc"
          list="mail-contacts"
          value={cc}
          onChange={(e) => setCc(e.target.value)}
          placeholder="Optional: add teammates"
          className="px-3 py-2 bg-[#08090C] border border-[#303744] rounded-lg text-white focus:outline-none focus:border-[#C7A45A]"
        />

        <label className="text-slate-400" htmlFor="mail-subject">Subject</label>
        <input
          id="mail-subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
          className="px-3 py-2 bg-[#08090C] border border-[#303744] rounded-lg text-white focus:outline-none focus:border-[#C7A45A]"
        />
      </div>

      <textarea
        rows={12}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        required
        placeholder="Write your message..."
        className="w-full px-3 py-3 bg-[#08090C] border border-[#303744] rounded-lg text-white leading-relaxed focus:outline-none focus:border-[#C7A45A]"
      />
      <div className="text-[11px] text-slate-500">Your name, Atlas Consultants and the phone number are added as a signature automatically.</div>

      {notice && (
        <div
          className={`p-3 rounded-lg border leading-relaxed ${
            notice.kind === 'ok'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
              : notice.kind === 'warn'
                ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                : 'border-red-500/40 bg-red-500/10 text-red-300'
          }`}
        >
          {notice.text}
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={sending}
          className="inline-flex items-center gap-2 px-5 py-2.5 font-semibold text-[#08090C] bg-[#C7A45A] hover:bg-[#d5b367] rounded-lg cursor-pointer disabled:opacity-60"
        >
          <Send size={13} />
          {sending ? 'Sending...' : 'Send email'}
        </button>
      </div>
    </form>
  );
};
