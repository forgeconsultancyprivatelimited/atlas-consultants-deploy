import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import {
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  Shield,
  ShieldAlert,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';

interface StaffUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  must_reset_password: number;
  created_at: string;
  last_login?: string | null;
}

const STAFF_ROLES = [
  'SUPER_ADMIN',
  'ADMIN',
  'MANAGING_DIRECTOR',
  'CEO',
  'CFO',
  'CTO',
  'CHRO',
  'MARKETING_CLIENT',
  'CLIENT',
];

export const TeamUsersView: React.FC = () => {
  const { hasPermission, user: currentUser } = useAuth();
  const canManage = hasPermission('team:manage');

  const [users, setUsers] = useState<StaffUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newForm, setNewForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'ADMIN',
    forceReset: true,
  });

  const [editTarget, setEditTarget] = useState<StaffUserRow | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    role: 'ADMIN',
    status: 'ACTIVE',
    resetPassword: '',
    forcePasswordReset: false,
    revokeSessions: false,
  });

  const loadUsers = async () => {
    setLoading(true);
    const res = await apiFetch<{ users: StaffUserRow[] }>('/api/admin/users');
    if (res.ok && res.data?.users) {
      setUsers(res.data.users);
    } else if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Unable to load users.' });
    }
    setLoading(false);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await apiFetch<{ user: StaffUserRow }>('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify(newForm),
    });
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Failed to create user.' });
      return;
    }
    setFeedback({ type: 'ok', text: `User ${newForm.email} created cleanly.` });
    setAddModalOpen(false);
    setNewForm({ name: '', email: '', password: '', role: 'ADMIN', forceReset: true });
    loadUsers();
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setFeedback(null);

    const payload: Record<string, unknown> = {
      name: editForm.name,
      role: editForm.role,
      status: editForm.status,
      forcePasswordReset: editForm.forcePasswordReset,
      revokeSessions: editForm.revokeSessions,
    };
    if (editForm.resetPassword.trim()) {
      payload.resetPassword = editForm.resetPassword.trim();
    }

    const res = await apiFetch<{ user: StaffUserRow }>(`/api/admin/users/${editTarget.id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Failed to update user.' });
      return;
    }
    setFeedback({ type: 'ok', text: `Updated ${editTarget.email} successfully.` });
    setEditTarget(null);
    loadUsers();
  };

  const handleQuickToggleStatus = async (u: StaffUserRow) => {
    const nextStatus = u.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const res = await apiFetch(`/api/admin/users/${u.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setFeedback({ type: 'ok', text: `${u.email} marked ${nextStatus}.` });
      loadUsers();
    } else {
      setFeedback({ type: 'err', text: res.error || 'Update failed.' });
    }
  };

  const handleQuickRevoke = async (u: StaffUserRow) => {
    const res = await apiFetch(`/api/admin/users/${u.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ revokeSessions: true }),
    });
    if (res.ok) {
      setFeedback({ type: 'ok', text: `All active sessions revoked for ${u.email}.` });
    } else {
      setFeedback({ type: 'err', text: res.error || 'Session revocation failed.' });
    }
  };

  const filtered = users.filter((u) => {
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.role.toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#303744]">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] mb-1">
            TEAM & ACCESS GOVERNANCE
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Users & Role Access Control
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Server-side RBAC directory. Passwords are scrypt-hashed and never stored or exposed in plaintext.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadUsers}
            className="flex items-center gap-1.5 px-3 py-2 text-xs bg-[#171A20] hover:bg-[#303744] text-slate-300 border border-[#303744] rounded-lg cursor-pointer"
          >
            <RefreshCw size={13} />
            <span>Refresh</span>
          </button>
          {canManage && (
            <button
              onClick={() => setAddModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] rounded-lg cursor-pointer"
            >
              <Plus size={14} />
              <span>Add Team User</span>
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-lg border text-xs flex items-center justify-between ${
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

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search name, email, or role..."
          className="bg-[#171A20] border border-[#303744] rounded-lg px-3.5 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#C7A45A] sm:w-80"
        />
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="bg-[#171A20] border border-[#303744] rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none"
        >
          <option value="ALL">All Roles ({users.length})</option>
          {STAFF_ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {/* Users Table */}
      <div className="bg-[#171A20] border border-[#303744] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#08090C] border-b border-[#303744] text-[10px] font-mono uppercase text-slate-400">
              <tr>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Security</th>
                <th className="py-3 px-4">Last Login</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#303744]/50">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400 font-mono">
                    Loading team directory...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    No matching users found.
                  </td>
                </tr>
              ) : (
                filtered.map((u) => {
                  const isSelf = currentUser?.id === u.id;
                  return (
                    <tr key={u.id} className="hover:bg-[#08090C]/50">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-white flex items-center gap-2">
                          <span>{u.name}</span>
                          {isSelf && (
                            <span className="text-[10px] font-mono text-[#C7A45A] border border-[#C7A45A]/40 px-1.5 py-0.5 rounded">
                              YOU
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400">{u.email}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] px-2 py-0.5 rounded bg-[#08090C] border border-[#303744] text-slate-200">
                          <Shield size={11} className="text-[#C7A45A]" />
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`font-mono text-[11px] font-semibold ${
                            u.status === 'ACTIVE' ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-300">
                        {u.must_reset_password ? (
                          <span className="text-amber-300">Reset Required</span>
                        ) : (
                          <span className="text-slate-400">Password Verified</span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-400 tabular-nums">
                        {u.last_login ? new Date(u.last_login).toLocaleString() : 'Never'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {canManage ? (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                setEditTarget(u);
                                setEditForm({
                                  name: u.name,
                                  role: u.role,
                                  status: u.status,
                                  resetPassword: '',
                                  forcePasswordReset: Boolean(u.must_reset_password),
                                  revokeSessions: false,
                                });
                              }}
                              className="px-2.5 py-1 text-[11px] bg-[#08090C] hover:bg-[#303744] border border-[#303744] text-slate-200 rounded cursor-pointer"
                            >
                              Edit / Reset
                            </button>
                            {!isSelf && (
                              <button
                                onClick={() => handleQuickToggleStatus(u)}
                                className={`px-2.5 py-1 text-[11px] border rounded cursor-pointer flex items-center gap-1 ${
                                  u.status === 'ACTIVE'
                                    ? 'bg-rose-950/30 border-rose-800/50 text-rose-300 hover:bg-rose-950/60'
                                    : 'bg-emerald-950/30 border-emerald-800/50 text-emerald-300 hover:bg-emerald-950/60'
                                }`}
                              >
                                {u.status === 'ACTIVE' ? <UserX size={11} /> : <UserCheck size={11} />}
                                <span>{u.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}</span>
                              </button>
                            )}
                            <button
                              onClick={() => handleQuickRevoke(u)}
                              className="px-2.5 py-1 text-[11px] bg-[#08090C] hover:bg-[#303744] border border-[#303744] text-amber-300 rounded cursor-pointer"
                              title="Revoke all active session tokens"
                            >
                              Revoke
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-500 font-mono">Read Only</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setAddModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
            <h2 className="text-lg font-bold text-white font-heading mb-1">Add Team User</h2>
            <p className="text-xs text-slate-400 mb-5">Provision a new internal user with RBAC role assignment.</p>
            <form onSubmit={handleCreateUser} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={newForm.name}
                  onChange={(e) => setNewForm({ ...newForm, name: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-medium mb-1">Corporate Email *</label>
                <input
                  type="email"
                  required
                  value={newForm.email}
                  onChange={(e) => setNewForm({ ...newForm, email: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-medium mb-1">Initial Password *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newForm.password}
                  onChange={(e) => setNewForm({ ...newForm, password: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-medium mb-1">Role *</label>
                <select
                  value={newForm.role}
                  onChange={(e) => setNewForm({ ...newForm, role: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                >
                  {STAFF_ROLES.filter((r) => r !== 'CLIENT').map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newForm.forceReset}
                  onChange={(e) => setNewForm({ ...newForm, forceReset: e.target.checked })}
                  className="accent-[#C7A45A]"
                />
                <span>Require password change on first login</span>
              </label>
              <div className="pt-4 border-t border-[#303744] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 bg-[#08090C] border border-[#303744] text-slate-300 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#C7A45A] text-[#08090C] font-semibold rounded-lg cursor-pointer"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editTarget && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setEditTarget(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
            <h2 className="text-lg font-bold text-white font-heading mb-1">Manage User</h2>
            <p className="text-xs text-slate-400 font-mono mb-5">{editTarget.email}</p>
            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Name</label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Role</label>
                  <select
                    value={editForm.role}
                    onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  >
                    {STAFF_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Status</label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-medium mb-1 flex items-center gap-1.5">
                  <KeyRound size={12} className="text-[#C7A45A]" />
                  <span>Set New Password (optional)</span>
                </label>
                <input
                  type="password"
                  minLength={6}
                  placeholder="Leave blank to keep existing password"
                  value={editForm.resetPassword}
                  onChange={(e) => setEditForm({ ...editForm, resetPassword: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editForm.forcePasswordReset}
                  onChange={(e) => setEditForm({ ...editForm, forcePasswordReset: e.target.checked })}
                  className="accent-[#C7A45A]"
                />
                <span>Force password reset on next login</span>
              </label>
              <label className="flex items-center gap-2 text-amber-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editForm.revokeSessions}
                  onChange={(e) => setEditForm({ ...editForm, revokeSessions: e.target.checked })}
                  className="accent-[#C7A45A]"
                />
                <span>Revoke all active session tokens</span>
              </label>
              <div className="pt-4 border-t border-[#303744] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  className="px-4 py-2 bg-[#08090C] border border-[#303744] text-slate-300 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#C7A45A] text-[#08090C] font-semibold rounded-lg cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
