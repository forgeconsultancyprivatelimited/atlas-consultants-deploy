import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, KeyRound, Mail, Shield } from 'lucide-react';
import { AtlasLogo } from '../components/AtlasLogo';
import { useAuth } from '../context/AuthContext';
import { navigateToPath } from '../lib/api';

export const AdminLoginView: React.FC = () => {
  const { loginAdmin, isStaff, isClient, logout } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!username.trim() || !password) {
      setError('Staff username and password are required.');
      return;
    }

    setLoading(true);
    const res = await loginAdmin(username.trim(), password);
    setLoading(false);

    if (!res.ok) {
      setError(res.error || 'Executive authentication failed.');
      return;
    }

    navigateToPath('/admin/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#08090C] text-[#F3F5F8] flex flex-col justify-between px-6 py-10 relative overflow-hidden">
      <div className="max-w-md w-full mx-auto flex items-center justify-between relative z-10">
        <button
          type="button"
          onClick={() => navigateToPath('/')}
          className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>Public Site</span>
        </button>

        <AtlasLogo variant="horizontal" size="sm" />
      </div>

      <motion.main
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-md w-full mx-auto my-10 bg-[#171A20] border border-[#303744] rounded-xl p-8 space-y-6 relative z-10 shadow-2xl"
      >
        <div className="flex justify-center pt-1 pb-2 bg-[#08090C]/70 border border-[#303744]/60 rounded-lg">
          <AtlasLogo variant="emblem" size="sm" />
        </div>

        <div className="space-y-1.5 border-b border-[#303744] pb-5">
          <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#C7A45A]">
            Executive & Staff Authorization
          </div>
          <h1 className="text-2xl font-bold text-white font-heading">
            Atlas Admin Sign In
          </h1>
          <p className="text-xs text-slate-400 leading-relaxed">
            Restricted internal console for Super Admin, Managing Director, CEO, CFO, and Marketing & Client leadership.
          </p>
        </div>

        {isStaff ? (
          <div className="space-y-4">
            <p className="text-xs text-emerald-300">
              Administrative session verified.
            </p>
            <button
              type="button"
              onClick={() => navigateToPath('/admin/dashboard')}
              className="w-full py-3 bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] font-bold text-xs uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Enter Admin Dashboard</span>
              <ArrowRight size={14} />
            </button>
          </div>
        ) : isClient ? (
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-rose-950/40 border border-rose-500/40 rounded-lg text-rose-300">
              Client accounts are not authorized to access administrative routes.
            </div>
            <button
              type="button"
              onClick={() => navigateToPath('/client/dashboard')}
              className="w-full py-2.5 bg-[#08090C] border border-[#303744] text-white rounded-lg hover:border-[#C7A45A] cursor-pointer"
            >
              Return to Client Dashboard
            </button>
            <button
              type="button"
              onClick={() => logout()}
              className="w-full py-2 text-slate-400 hover:text-white cursor-pointer"
            >
              Sign Out Client Session
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Executive Username / Email
              </label>
              <div className="relative">
                <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="executive@atlasconsultant.in"
                  className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <KeyRound size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-rose-950/40 border border-rose-500/40 rounded-lg text-xs text-rose-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#123B73] hover:bg-[#1a4b8f] disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider rounded-lg border border-[#C7A45A]/40 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{loading ? 'Authenticating...' : 'Authenticate to Admin OS'}</span>
              <ArrowRight size={14} />
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-[#303744] flex items-center gap-2 text-[11px] text-slate-400">
          <Shield size={14} className="text-[#C7A45A] shrink-0" />
          <span>Role-based backend authorization & rate-limited session gateway</span>
        </div>
      </motion.main>

      <footer className="max-w-md w-full mx-auto text-center text-[11px] text-slate-500">
        Atlas Consultants Internal Security Boundary
      </footer>
    </div>
  );
};
