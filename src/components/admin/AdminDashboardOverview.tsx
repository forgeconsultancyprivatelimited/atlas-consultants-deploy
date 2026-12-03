import React from 'react';
import { useCrm, formatCurrency } from '../../context/CrmContext';
import {
  AlertCircle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  Plus,
  TrendingUp,
  UserCheck,
  Users,
  Zap,
} from 'lucide-react';

export const AdminDashboardOverview: React.FC = () => {
  const {
    leads,
    clients,
    projects,
    proposals,
    expenses,
    invoices,
    payments,
    meetings,
    totalRevenueINR,
    totalExpensesINR,
    netProfitINR,
    outstandingPaymentsINR,
    monthlyRevenueINR,
    setAdminTab,
  } = useCrm();

  const totalLeads = leads.length;
  const activeClients = clients.length;
  const totalProjects = projects.length;
  const pendingProposals = proposals.filter((p) => p.status === 'Sent' || p.status === 'Viewed').length;
  const upcomingMeetings = meetings.filter((m) => m.status === 'Confirmed').length;

  const hasAnyActivity =
    totalLeads > 0 ||
    activeClients > 0 ||
    totalProjects > 0 ||
    totalRevenueINR > 0 ||
    totalExpensesINR > 0 ||
    invoices.length > 0;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#303744]">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] mb-1">
            EXECUTIVE COMMAND CENTER
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Live Business Intelligence
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time operational, commercial, and financial monitoring for Atlas Consultants.
          </p>
        </div>

        {/* Quick actions strip */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setAdminTab('leads')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#123B73] hover:bg-[#1a4b8f] text-white rounded-lg transition-colors cursor-pointer"
          >
            <Plus size={13} />
            <span>Add Lead</span>
          </button>
          <button
            onClick={() => setAdminTab('proposals')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#171A20] hover:bg-[#303744] text-white border border-[#303744] rounded-lg transition-colors cursor-pointer"
          >
            <FileText size={13} />
            <span>New Proposal</span>
          </button>
          <button
            onClick={() => setAdminTab('finance')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#171A20] hover:bg-[#303744] text-white border border-[#303744] rounded-lg transition-colors cursor-pointer"
          >
            <DollarSign size={13} />
            <span>Record Finance</span>
          </button>
        </div>
      </div>

      {/* 10 Core Business Statistics KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {/* Total Leads */}
        <div
          onClick={() => setAdminTab('leads')}
          className="bg-[#171A20] border border-[#303744] hover:border-[#C7A45A]/50 p-4 rounded-xl transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Total Leads</span>
            <Users size={16} className="text-blue-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-extrabold text-white font-heading">
            {totalLeads}
          </div>
          <div className="text-[10px] text-slate-400 mt-1 flex items-center justify-between">
            <span>Inbound Pipeline</span>
            <span className="text-[#C7A45A] group-hover:underline">View CRM &rarr;</span>
          </div>
        </div>

        {/* Active Clients */}
        <div
          onClick={() => setAdminTab('clients')}
          className="bg-[#171A20] border border-[#303744] hover:border-[#C7A45A]/50 p-4 rounded-xl transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Active Clients</span>
            <UserCheck size={16} className="text-emerald-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-extrabold text-white font-heading">
            {activeClients}
          </div>
          <div className="text-[10px] text-slate-400 mt-1 flex items-center justify-between">
            <span>Retainers & Projects</span>
            <span className="text-[#C7A45A] group-hover:underline">Directory &rarr;</span>
          </div>
        </div>

        {/* Total Projects */}
        <div
          onClick={() => setAdminTab('projects')}
          className="bg-[#171A20] border border-[#303744] hover:border-[#C7A45A]/50 p-4 rounded-xl transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Total Projects</span>
            <FolderKanban size={16} className="text-purple-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-extrabold text-white font-heading">
            {totalProjects}
          </div>
          <div className="text-[10px] text-slate-400 mt-1 flex items-center justify-between">
            <span>Engagements</span>
            <span className="text-[#C7A45A] group-hover:underline">Kanban &rarr;</span>
          </div>
        </div>

        {/* Pending Proposals */}
        <div
          onClick={() => setAdminTab('proposals')}
          className="bg-[#171A20] border border-[#303744] hover:border-[#C7A45A]/50 p-4 rounded-xl transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Pending Proposals</span>
            <FileText size={16} className="text-amber-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-extrabold text-white font-heading">
            {pendingProposals}
          </div>
          <div className="text-[10px] text-slate-400 mt-1 flex items-center justify-between">
            <span>Awaiting Sign-off</span>
            <span className="text-[#C7A45A] group-hover:underline">Proposals &rarr;</span>
          </div>
        </div>

        {/* Upcoming Client Meetings */}
        <div
          onClick={() => setAdminTab('meetings')}
          className="bg-[#171A20] border border-[#303744] hover:border-[#C7A45A]/50 p-4 rounded-xl transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Upcoming Meetings</span>
            <Calendar size={16} className="text-sky-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-extrabold text-white font-heading">
            {upcomingMeetings}
          </div>
          <div className="text-[10px] text-slate-400 mt-1 flex items-center justify-between">
            <span>Scheduled Briefings</span>
            <span className="text-[#C7A45A] group-hover:underline">Calendar &rarr;</span>
          </div>
        </div>

        {/* Total Revenue */}
        <div
          onClick={() => setAdminTab('finance')}
          className="bg-[#171A20] border border-[#303744] hover:border-[#C7A45A]/50 p-4 rounded-xl transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Total Revenue</span>
            <DollarSign size={16} className="text-emerald-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-white font-mono">
            {formatCurrency(totalRevenueINR, 'INR')}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            Confirmed collected payments
          </div>
        </div>

        {/* Outstanding Payments */}
        <div
          onClick={() => setAdminTab('finance')}
          className="bg-[#171A20] border border-[#303744] hover:border-[#C7A45A]/50 p-4 rounded-xl transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Outstanding Invoices</span>
            <Clock size={16} className="text-amber-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-amber-300 font-mono">
            {formatCurrency(outstandingPaymentsINR, 'INR')}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            Accounts receivable
          </div>
        </div>

        {/* Total Expenses */}
        <div
          onClick={() => setAdminTab('finance')}
          className="bg-[#171A20] border border-[#303744] hover:border-[#C7A45A]/50 p-4 rounded-xl transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Total Expenses</span>
            <ArrowDownRight size={16} className="text-rose-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-rose-300 font-mono">
            {formatCurrency(totalExpensesINR, 'INR')}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            Recorded business costs
          </div>
        </div>

        {/* Net Profit */}
        <div
          onClick={() => setAdminTab('finance')}
          className="bg-[#171A20] border border-[#303744] hover:border-[#C7A45A]/50 p-4 rounded-xl transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Net Profit</span>
            <TrendingUp size={16} className="text-[#C7A45A] group-hover:scale-110 transition-transform" />
          </div>
          <div
            className={`text-xl sm:text-2xl font-extrabold font-mono ${
              netProfitINR >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {formatCurrency(netProfitINR, 'INR')}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            Revenue minus Expenses
          </div>
        </div>

        {/* Monthly Revenue */}
        <div
          onClick={() => setAdminTab('finance')}
          className="bg-[#171A20] border border-[#303744] hover:border-[#C7A45A]/50 p-4 rounded-xl transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Monthly Revenue</span>
            <Calendar size={16} className="text-cyan-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-white font-mono">
            {formatCurrency(monthlyRevenueINR, 'INR')}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            Current calendar month
          </div>
        </div>
      </div>

      {/* When no business activity yet, show clean initial launch state */}
      {!hasAnyActivity && (
        <div className="bg-[#171A20] border border-[#303744] rounded-2xl p-8 sm:p-12 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-[#081D3A] border border-[#C7A45A] flex items-center justify-center text-[#C7A45A] mx-auto">
            <Zap size={32} />
          </div>

          <div className="max-w-xl mx-auto space-y-2">
            <div className="text-xs font-mono uppercase tracking-widest text-[#C7A45A]">
              INITIAL BUSINESS BASELINE // DAY ONE
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
              All financial & operational records start at ZERO.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Atlas Consultants is a newly launched consulting firm. All metrics, financial ledger balances, 
              leads, and client accounts are cleanly initialized with zero fabrication.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto pt-4 text-xs">
            <button
              onClick={() => setAdminTab('leads')}
              className="p-4 bg-[#08090C] border border-[#303744] hover:border-[#C7A45A] rounded-xl text-left space-y-2 transition-all cursor-pointer"
            >
              <div className="font-bold text-white flex items-center gap-1.5">
                <Users size={14} className="text-blue-400" />
                <span>1. Add First Prospect</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Log a new prospective lead from India or international markets into the pipeline.
              </p>
            </button>

            <button
              onClick={() => setAdminTab('finance')}
              className="p-4 bg-[#08090C] border border-[#303744] hover:border-[#C7A45A] rounded-xl text-left space-y-2 transition-all cursor-pointer"
            >
              <div className="font-bold text-white flex items-center gap-1.5">
                <DollarSign size={14} className="text-emerald-400" />
                <span>2. Record First Expense</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Log initial incorporation fees, software tools, or marketing setup expenses.
              </p>
            </button>

            <button
              onClick={() => setAdminTab('proposals')}
              className="p-4 bg-[#08090C] border border-[#303744] hover:border-[#C7A45A] rounded-xl text-left space-y-2 transition-all cursor-pointer"
            >
              <div className="font-bold text-white flex items-center gap-1.5">
                <FileText size={14} className="text-purple-400" />
                <span>3. Build First Proposal</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Generate an executive client proposal from the 100-item service catalog.
              </p>
            </button>
          </div>
        </div>
      )}

      {/* 2-Column Operational Intelligence: Pipeline Stages & Financial Health */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Lead Conversion Pipeline */}
        <div className="lg:col-span-7 bg-[#171A20] border border-[#303744] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#303744]/60">
            <div>
              <h3 className="text-lg font-bold text-white font-heading">
                Client Acquisition Funnel
              </h3>
              <p className="text-xs text-slate-400">
                Lead distribution across 7 standardized advisory conversion stages.
              </p>
            </div>
            <button
              onClick={() => setAdminTab('leads')}
              className="text-xs font-semibold uppercase text-[#C7A45A] hover:underline"
            >
              Open Pipeline
            </button>
          </div>

          {/* Stage Progress Bars */}
          <div className="space-y-4">
            {[
              { stage: 'New Lead', color: 'bg-blue-500' },
              { stage: 'Contacted', color: 'bg-sky-500' },
              { stage: 'Meeting Scheduled', color: 'bg-indigo-500' },
              { stage: 'Qualified', color: 'bg-amber-500' },
              { stage: 'Proposal Sent', color: 'bg-orange-500' },
              { stage: 'Negotiation', color: 'bg-purple-500' },
              { stage: 'Won', color: 'bg-emerald-500' },
            ].map(({ stage, color }) => {
              const count = leads.filter((l) => l.status === stage).length;
              const percent = totalLeads > 0 ? (count / totalLeads) * 100 : 0;

              return (
                <div key={stage} className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span className="font-medium">{stage}</span>
                    <span className="font-mono text-slate-400">
                      {count} ({Math.round(percent)}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#08090C] overflow-hidden">
                    <div
                      className={`h-full ${color} transition-all duration-500`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {totalLeads === 0 && (
            <div className="p-4 bg-[#08090C] border border-[#303744]/40 rounded-lg text-center text-xs text-slate-400">
              No leads currently in the pipeline. Prospective client inquiries from the website will automatically populate here.
            </div>
          )}
        </div>

        {/* Right Column: Financial Health & Invoices */}
        <div className="lg:col-span-5 space-y-6">
          {/* Revenue vs Expenses Summary */}
          <div className="bg-[#171A20] border border-[#303744] rounded-xl p-6 sm:p-8 space-y-5">
            <h3 className="text-lg font-bold text-white font-heading">
              Financial Balance
            </h3>

            <div className="space-y-4 text-xs">
              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>Collected Revenue</span>
                  <span className="font-mono font-bold text-emerald-400">
                    {formatCurrency(totalRevenueINR, 'INR')}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#08090C] overflow-hidden">
                  <div
                    className="h-full bg-emerald-500"
                    style={{
                      width: totalRevenueINR > 0 ? '100%' : '0%',
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>Total Expenses</span>
                  <span className="font-mono font-bold text-rose-400">
                    {formatCurrency(totalExpensesINR, 'INR')}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#08090C] overflow-hidden">
                  <div
                    className="h-full bg-rose-500"
                    style={{
                      width: totalExpensesINR > 0 ? `${Math.min(100, (totalExpensesINR / Math.max(1, totalRevenueINR)) * 100)}%` : '0%',
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#303744]/60 flex justify-between items-center text-xs">
              <span className="text-slate-400">Operating Net Profit:</span>
              <span
                className={`font-mono text-base font-bold ${
                  netProfitINR >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {formatCurrency(netProfitINR, 'INR')}
              </span>
            </div>
          </div>

          {/* Pending Invoices Strip */}
          <div className="bg-[#171A20] border border-[#303744] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#303744]/60">
              <div className="text-sm font-bold text-white">Outstanding Invoices</div>
              <button
                onClick={() => setAdminTab('finance')}
                className="text-xs text-[#C7A45A] hover:underline"
              >
                View Invoices ({invoices.length})
              </button>
            </div>

            {invoices.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">
                No invoices created yet. Generate your first invoice when a project milestone is activated.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-48 overflow-y-auto">
                {invoices.slice(0, 4).map((inv) => (
                  <div
                    key={inv.id}
                    className="p-3 bg-[#08090C] rounded-lg border border-[#303744]/60 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-semibold text-white">{inv.clientName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {inv.invoiceNumber} · Due {inv.dueDate}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-white">
                        {formatCurrency(inv.totalAmount, inv.currency)}
                      </div>
                      <span
                        className={`text-[9px] uppercase px-1.5 py-0.2 rounded font-mono ${
                          inv.status === 'Paid'
                            ? 'bg-emerald-950 text-emerald-300'
                            : 'bg-amber-950 text-amber-300'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
