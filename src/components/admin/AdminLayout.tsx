import React, { useState } from 'react';
import { useCrm } from '../../context/CrmContext';
import { useAuth } from '../../context/AuthContext';
import { navigateToPath } from '../../lib/api';
import { AtlasSymbol } from '../AtlasLogo';
import { NotificationsDropdown } from './NotificationsDropdown';
import { FirstTimeSetupWizardModal } from './FirstTimeSetupWizardModal';
import {
  BarChart3,
  Calendar,
  Database,
  DollarSign,
  Download,
  History,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  Globe,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  RotateCcw,
  Settings,
  Shield,
  ShoppingBag,
  Sparkles,
  Upload,
  UserCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';

export const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    adminTab,
    setAdminTab,
    setAppMode,
    resetAllToZero,
    exportDatabaseJSON,
    importDatabaseJSON,
    leads,
    invoices,
    projects,
    meetings,
    settings,
  } = useCrm();

  const { user, isStaff, hasPermission, logout } = useAuth();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [dbFeedback, setDbFeedback] = useState<string | null>(null);

  if (!isStaff || !user) {
    return null;
  }

  const pendingInvoicesCount = invoices.filter(
    (i) => i.status === 'Sent' || i.status === 'Partially Paid' || i.status === 'Overdue'
  ).length;

  const newLeadsCount = leads.filter((l) => l.status === 'New Lead').length;
  const activeProjectsCount = projects.filter((p) => p.status === 'In Progress').length;
  const upcomingMeetingsCount = meetings.filter((m) => m.status === 'Confirmed').length;

  const navItems: Array<{
    id: string;
    label: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
    badge?: number;
    visible: boolean;
  }> = [
    { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard, visible: hasPermission('dashboard:view') },
    { id: 'leads', label: 'CRM & Leads Pipeline', icon: Users, badge: newLeadsCount, visible: hasPermission('crm:read') },
    { id: 'clients', label: 'Client Directory', icon: UserCheck, visible: hasPermission('clients:read') },
    { id: 'quotations', label: 'Quotations & MSA/SOW', icon: FileSpreadsheet, visible: hasPermission('quotations:read') },
    { id: 'orders', label: 'Client Orders', icon: ShoppingBag, visible: hasPermission('orders:read') },
    { id: 'catalog', label: 'Products & Services', icon: Package, visible: hasPermission('catalog:read') },
    { id: 'projects', label: 'Consulting Projects', icon: FolderKanban, badge: activeProjectsCount, visible: hasPermission('projects:read') },
    { id: 'proposals', label: 'Proposal Builder', icon: FileText, visible: hasPermission('quotations:read') },
    {
      id: 'finance',
      label: 'Finance & Invoicing',
      icon: DollarSign,
      badge: pendingInvoicesCount,
      visible: hasPermission('invoices:read') || hasPermission('payments:read'),
    },
    { id: 'services', label: 'Advisory Rate Card', icon: Layers, visible: hasPermission('catalog:read') },
    { id: 'meetings', label: 'Client Meetings', icon: Calendar, badge: upcomingMeetingsCount, visible: hasPermission('crm:read') },
    { id: 'reports', label: 'Financial Reports', icon: BarChart3, visible: hasPermission('payments:read') },
    { id: 'team', label: 'Team & Users (RBAC)', icon: UserCog, visible: hasPermission('team:read') },
    { id: 'emails', label: 'Emails & Razorpay Env', icon: Mail, visible: hasPermission('clients:read') },
    { id: 'activity', label: 'Activity Log', icon: History, visible: hasPermission('audit:read') },
    { id: 'settings', label: 'Admin Settings', icon: Settings, visible: hasPermission('settings:system') },
  ];

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const ok = importDatabaseJSON(content);
        if (ok) {
          setDbFeedback('CRM JSON backup restored cleanly.');
        } else {
          setDbFeedback('Failed to parse backup JSON file.');
        }
      }
    };
    reader.readAsText(file);
  };

  const handleSignOut = async () => {
    await logout();
    setAppMode('website');
    navigateToPath('/admin/login');
  };

  const handleGoToWebsite = () => {
    setAppMode('website');
    navigateToPath('/');
  };

  return (
    <div className="min-h-screen bg-[#08090C] text-[#F3F5F8] flex flex-col antialiased">
      {/* First-Time Setup Alert Banner if not completed */}
      {!settings.isSetupWizardCompleted && (
        <div className="bg-[#081D3A] border-b border-[#C7A45A]/40 px-4 py-2 text-xs flex items-center justify-between text-slate-200">
          <div className="flex items-center gap-2">
            <Sparkles size={14} className="text-[#C7A45A]" />
            <span>
              <strong>Newly Launched Business:</strong> All balances start at strict ₹0.00. Configure practice parameters & legal entity.
            </span>
          </div>
          <button
            onClick={() => setWizardOpen(true)}
            className="px-3 py-1 bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] font-bold rounded uppercase tracking-wider text-[10px] transition-colors cursor-pointer"
          >
            Launch Setup Wizard
          </button>
        </div>
      )}

      {/* Top Navbar */}
      <header className="h-16 bg-[#171A20] border-b border-[#303744] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="lg:hidden p-1.5 rounded text-slate-300 hover:text-white hover:bg-[#303744] cursor-pointer"
            aria-label="Toggle admin sidebar"
          >
            <Menu size={20} />
          </button>

          <div className="flex items-center gap-3">
            <AtlasSymbol size={28} colorScheme="dark" />
            <div>
              <div className="text-sm font-extrabold tracking-wider font-heading text-white flex items-center gap-2">
                <span>ATLAS</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#081D3A] text-[#C7A45A] border border-[#123B73]">
                  EXECUTIVE ADMIN OS
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Header Actions */}
        <div className="flex items-center gap-3">
          <NotificationsDropdown />

          {/* Authenticated Staff Identity (No mock role switcher) */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#08090C] border border-[#303744] text-xs">
            <Shield size={13} className="text-[#C7A45A]" />
            <span className="text-white font-semibold">{user.name}</span>
            <span className="text-slate-500">·</span>
            <span className="font-mono text-[10px] text-[#C7A45A]">{user.role}</span>
          </div>

          {hasPermission('settings:system') && (
            <button
              onClick={() => {
                setDbFeedback(null);
                setSettingsModalOpen(true);
              }}
              className="p-2 rounded-lg bg-[#08090C] border border-[#303744] text-slate-300 hover:text-white hover:border-slate-500 transition-colors cursor-pointer"
              title="CRM Backup & Reset to Zero"
            >
              <Database size={15} />
            </button>
          )}

          <button
            onClick={handleGoToWebsite}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#08090C] border border-[#303744] hover:border-[#C7A45A] text-slate-200 text-xs font-medium cursor-pointer"
          >
            <Globe size={13} className="text-[#C7A45A]" />
            <span className="hidden sm:inline">Website</span>
          </button>

          <button
            onClick={handleSignOut}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/50 border border-rose-800/50 text-rose-300 text-xs font-semibold cursor-pointer"
          >
            <LogOut size={13} />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Content Area with Sidebar */}
      <div className="flex-1 flex overflow-hidden">
        <aside
          className={`${
            mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0 fixed lg:static inset-y-0 left-0 top-16 z-30 w-64 bg-[#171A20] border-r border-[#303744] flex flex-col justify-between transition-transform duration-200`}
        >
          <div className="p-4 space-y-1 overflow-y-auto">
            <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-400 px-3 py-2">
              Management Modules
            </div>

            {navItems
              .filter((item) => item.visible)
              .map((item) => {
                const Icon = item.icon;
                const isActive = adminTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setAdminTab(item.id as any);
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#123B73] text-white font-semibold'
                        : 'text-slate-300 hover:bg-[#08090C] hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon size={16} className={isActive ? 'text-[#C7A45A]' : 'text-slate-400'} />
                      <span>{item.label}</span>
                    </div>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#08090C] text-[#C7A45A] border border-[#303744]">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
          </div>

          <div className="p-4 border-t border-[#303744] space-y-3">
            <div className="p-3 bg-[#08090C] rounded-lg border border-[#303744]/60 text-[11px] text-slate-400">
              <div className="text-white font-semibold flex items-center gap-1.5 mb-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>Zero-Data Mode Active</span>
              </div>
              <div className="font-mono text-[10px] text-slate-300 truncate">{user.email}</div>
              <div className="text-[10px] text-slate-400 mt-0.5 font-mono">Role: {user.role}</div>
            </div>

            <button
              onClick={() => setWizardOpen(true)}
              className="w-full flex items-center justify-center gap-2 py-2 text-xs text-[#C7A45A] border border-[#C7A45A]/40 rounded hover:bg-[#081D3A] transition-colors cursor-pointer"
            >
              <Sparkles size={13} />
              <span>Run Setup Wizard</span>
            </button>

            <button
              onClick={handleGoToWebsite}
              className="w-full flex items-center justify-center gap-2 py-2 text-xs text-slate-400 hover:text-white border border-[#303744] rounded hover:bg-[#08090C] transition-colors cursor-pointer"
            >
              <ExternalLink size={13} />
              <span>Exit to Website</span>
            </button>
          </div>
        </aside>

        {mobileSidebarOpen && (
          <div
            onClick={() => setMobileSidebarOpen(false)}
            className="lg:hidden fixed inset-0 bg-black/60 z-20 backdrop-blur-sm top-16"
          />
        )}

        <main className="flex-1 overflow-y-auto bg-[#08090C] p-4 sm:p-8">{children}</main>
      </div>

      <FirstTimeSetupWizardModal isOpen={wizardOpen} onClose={() => setWizardOpen(false)} />

      {settingsModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setSettingsModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>

            <h3 className="text-lg font-bold text-white font-heading mb-1">CRM Database Administration</h3>
            <p className="text-xs text-slate-400 mb-5">
              Export local CRM backups, import JSON files, or reset local CRM counters to zero.
            </p>

            {dbFeedback && (
              <div className="mb-4 p-2.5 bg-[#08090C] border border-[#C7A45A]/50 rounded text-xs text-emerald-300">
                {dbFeedback}
              </div>
            )}

            <div className="space-y-4">
              <button
                onClick={exportDatabaseJSON}
                className="w-full flex items-center justify-between p-3.5 bg-[#08090C] border border-[#303744] hover:border-[#C7A45A] rounded-lg text-xs text-white transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Download size={15} className="text-[#C7A45A]" />
                  <span>Export Database Backup (.json)</span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">SAVE</span>
              </button>

              <label className="w-full flex items-center justify-between p-3.5 bg-[#08090C] border border-[#303744] hover:border-[#C7A45A] rounded-lg text-xs text-white transition-colors cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <Upload size={15} className="text-blue-400" />
                  <span>Restore from Backup File</span>
                </div>
                <input type="file" accept=".json" onChange={handleImportFile} className="hidden" />
                <span className="text-[10px] text-slate-400 font-mono">LOAD</span>
              </label>

              <div className="pt-3 border-t border-[#303744]">
                <button
                  onClick={() => {
                    resetAllToZero();
                    setSettingsModalOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 p-3 bg-rose-950/30 hover:bg-rose-950/60 border border-rose-800/50 rounded-lg text-xs text-rose-300 font-semibold transition-colors cursor-pointer"
                >
                  <RotateCcw size={14} />
                  <span>Reset Local CRM Operations to ZERO</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
