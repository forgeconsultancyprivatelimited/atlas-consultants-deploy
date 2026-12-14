import React, { useEffect, useMemo, useRef, useState } from 'react';
import { History, RefreshCw, Search } from 'lucide-react';
import { apiFetch } from '../../lib/api';

interface ActivityRow {
  id: string;
  actor_email: string;
  actor_role: string;
  action: string;
  module: string;
  details: string;
  ip_address: string;
  created_at: string;
}

const fmtTime = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
};

export const ActivityLogView: React.FC = () => {
  const [rows, setRows] = useState<ActivityRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [actorFilter, setActorFilter] = useState('');
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
  const openedAt = useRef(Date.now());

  const load = async () => {
    setLoading(true);
    const res = await apiFetch<{ logs: ActivityRow[] }>('/api/admin/audit-logs?limit=1000');
    if (res.ok && Array.isArray(res.data?.logs)) {
      setRows(res.data.logs);
      setError('');
      setLastRefreshed(new Date());
    } else {
      setError(res.error || 'Could not load the activity log.');
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 20000); // keeps the log live while the tab is open
    return () => clearInterval(timer);
  }, []);

  const modules = useMemo(() => Array.from(new Set(rows.map((r) => r.module))).sort(), [rows]);
  const actors = useMemo(() => Array.from(new Set(rows.map((r) => r.actor_email))).sort(), [rows]);

  const filtered = rows.filter((r) => {
    if (moduleFilter && r.module !== moduleFilter) return false;
    if (actorFilter && r.actor_email !== actorFilter) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return `${r.action} ${r.details} ${r.actor_email} ${r.module}`.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#303744]">
        <div>
          <div className="text-xs font-mono text-[#C7A45A] uppercase tracking-wider mb-1">Every change, by everyone</div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white font-heading flex items-center gap-3">
            <History size={26} className="text-[#C7A45A]" />
            Activity Log
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Every update made by your team is stored on the server with who did it, when, and what changed. Refreshes automatically.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#171A20] border border-[#303744] hover:border-[#C7A45A]/50 text-slate-200 rounded-lg cursor-pointer disabled:opacity-60"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          Refresh{lastRefreshed ? ` · ${lastRefreshed.toLocaleTimeString('en-IN')}` : ''}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search action, details or person..."
            className="w-full pl-9 pr-3 py-2.5 text-xs bg-[#08090C] border border-[#303744] rounded-lg text-white focus:outline-none focus:border-[#C7A45A]"
          />
        </div>
        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          className="px-3 py-2.5 text-xs bg-[#08090C] border border-[#303744] rounded-lg text-white"
        >
          <option value="">All modules</option>
          {modules.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <select
          value={actorFilter}
          onChange={(e) => setActorFilter(e.target.value)}
          className="px-3 py-2.5 text-xs bg-[#08090C] border border-[#303744] rounded-lg text-white"
        >
          <option value="">Everyone</option>
          {actors.map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>
      </div>

      {error && <div className="p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-red-300 text-xs">{error}</div>}

      <div className="bg-[#171A20] border border-[#303744] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[#303744] text-xs font-mono text-slate-400">
          {filtered.length} of {rows.length} entries
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#08090C] border-b border-[#303744] text-[10px] font-mono uppercase text-slate-400">
              <tr>
                <th className="py-2.5 px-4 whitespace-nowrap">When</th>
                <th className="py-2.5 px-4">Who</th>
                <th className="py-2.5 px-4">Module</th>
                <th className="py-2.5 px-4">Action</th>
                <th className="py-2.5 px-4">What changed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#303744]/40">
              {filtered.map((r) => {
                const isNew = new Date(r.created_at).getTime() > openedAt.current;
                return (
                  <tr key={r.id} className="align-top hover:bg-[#08090C]/50">
                    <td className="py-2.5 px-4 font-mono text-slate-300 whitespace-nowrap tabular-nums">
                      {fmtTime(r.created_at)}
                      {isNew && <span className="ml-2 text-[9px] text-emerald-300 border border-emerald-500/40 rounded px-1">NEW</span>}
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="text-white">{r.actor_email}</div>
                      <div className="text-[10px] font-mono text-slate-500">{r.actor_role}</div>
                    </td>
                    <td className="py-2.5 px-4 text-slate-200">{r.module}</td>
                    <td className="py-2.5 px-4 font-mono text-[#C7A45A] break-all">{r.action}</td>
                    <td className="py-2.5 px-4 text-slate-300 break-words max-w-md">{r.details}</td>
                  </tr>
                );
              })}
              {filtered.length === 0 && !loading && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">No activity matches these filters yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
