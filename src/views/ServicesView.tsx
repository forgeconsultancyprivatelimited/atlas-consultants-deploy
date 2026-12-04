import React, { useState } from 'react';
import { PageId } from '../types';
import { useCrm, formatCurrency } from '../context/CrmContext';
import { 
  Briefcase, 
  ArrowRight, 
  CheckCircle2, 
  Calendar, 
  FileText, 
  Sparkles, 
  Layers, 
  ShieldCheck, 
  Globe2, 
  Clock, 
  TrendingUp, 
  Cpu
} from 'lucide-react';

interface ServicesViewProps {
  onNavigate: (page: PageId) => void;
  onOpenContact: (prefillNote?: string) => void;
}

export const ServicesView: React.FC<ServicesViewProps> = ({ onNavigate, onOpenContact }) => {
  const { services } = useCrm();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [currencyMode, setCurrencyMode] = useState<'INR' | 'USD'>('INR');

  const categories = ['All', 'Strategy', 'Creative', 'Digital', 'Operations', 'Finance', 'AI'];
  const categoryMatch: Record<string, string> = {
    Strategy: 'Strategy & Growth',
    Creative: 'Creativity & Brand',
    Digital: 'Digital & Software',
    Operations: 'Operations & Process',
    Finance: 'Finance & Capital',
    AI: 'AI & Automation',
  };

  const filteredServices = selectedCategory === 'All' 
    ? services 
    : services.filter(s => s.category === (categoryMatch[selectedCategory] ?? selectedCategory));

  const engagementModels = [
    {
      title: 'Fixed Scope & Milestone-Gated',
      badge: 'Most Popular',
      desc: 'Defined scope, clear milestone gates, and committed turnaround times. Invoices are unlocked exclusively upon deliverable review and stakeholder approval.',
      bestFor: 'Transformational roadmaps, brand revamps, AI architecture audits, and GTM strategy builds.',
      icon: Layers,
    },
    {
      title: 'Executive Advisory Retainer',
      badge: 'Dedicated Capacity',
      desc: 'Ongoing strategic advisory, board-level sounding board, weekly strategy scrums, and priority access to Atlas Partners and senior SMEs.',
      bestFor: 'Scale-ups navigating global expansion, Series A/B portfolio leadership, and enterprise business model pivots.',
      icon: Clock,
    },
    {
      title: 'Integrated Turnkey Mandates',
      badge: 'Full Transformation',
      desc: 'End-to-end execution combining strategy formulation, identity architecture, process re-engineering, and custom technology deployment.',
      bestFor: 'Companies undergoing complete brand repositioning or entering international markets (India ↔ US/UK/UAE).',
      icon: TrendingUp,
    },
    {
      title: 'Specialized Hourly Consult',
      badge: 'Targeted Advisory',
      desc: 'Targeted deep-dive sessions with subject matter experts for rapid diagnostic reviews, M&A due diligence second opinions, or tech architecture triage.',
      bestFor: 'Rapid troubleshooting, investor pitch deck audit, and vendor evaluation.',
      icon: Cpu,
    },
  ];

  return (
    <div className="min-h-screen bg-[#08090C] text-[#F3F5F8] pt-28 pb-24">
      {/* Top Breadcrumb & Header */}
      <div className="max-w-7xl mx-auto px-6 mb-16">
        <div className="flex items-center gap-2 text-xs font-mono text-[#C7A45A] uppercase tracking-wider mb-4">
          <Briefcase size={14} />
          <span>Practice Areas & Professional Services</span>
          <span className="text-slate-600">/</span>
          <span>Dual Currency (Domestic & International)</span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#303744]/40">
          <div className="max-w-3xl">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white font-heading tracking-tight leading-tight mb-4">
              Consulting Practices & Engagement Models
            </h1>
            <p className="text-base text-slate-300 leading-relaxed">
              We deliver rigorous strategic direction, bold creative positioning, and disciplined systems transformation. 
              Serving ambitious Indian enterprises and international organizations across the USA, UK, UAE, Canada, and Australia.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* Currency Switcher */}
            <div className="bg-[#171A20] border border-[#303744] p-1 rounded-lg flex items-center">
              <button
                onClick={() => setCurrencyMode('INR')}
                className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors ${
                  currencyMode === 'INR' ? 'bg-[#081D3A] text-[#C7A45A] border border-[#C7A45A]/30' : 'text-slate-400 hover:text-white'
                }`}
              >
                ₹ INR (India)
              </button>
              <button
                onClick={() => setCurrencyMode('USD')}
                className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors ${
                  currencyMode === 'USD' ? 'bg-[#081D3A] text-[#C7A45A] border border-[#C7A45A]/30' : 'text-slate-400 hover:text-white'
                }`}
              >
                $ USD (Global)
              </button>
            </div>

            <button
              onClick={() => onNavigate('booking')}
              className="px-5 py-2.5 bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] text-xs font-semibold uppercase tracking-wider rounded transition-colors flex items-center gap-2 shadow-sm"
            >
              <Calendar size={14} />
              <span>Book Consultation</span>
            </button>
          </div>
        </div>
      </div>

      {/* Engagement Models Overview */}
      <div className="max-w-7xl mx-auto px-6 mb-20">
        <div className="mb-8">
          <div className="text-xs font-mono text-[#C7A45A] uppercase tracking-wider mb-2">
            Structuring Engagements
          </div>
          <h2 className="text-2xl font-bold text-white font-heading">
            How We Partner With Client Organizations
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {engagementModels.map((m, idx) => {
            const Icon = m.icon;
            return (
              <div 
                key={idx}
                className="bg-[#171A20]/80 border border-[#303744] hover:border-[#C7A45A]/50 transition-all rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-lg bg-[#081D3A] border border-[#303744] flex items-center justify-center text-[#C7A45A]">
                      <Icon size={20} />
                    </div>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#08090C] text-slate-300 border border-[#303744]">
                      {m.badge}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">{m.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed mb-4">{m.desc}</p>
                </div>
                <div className="pt-4 border-t border-[#303744]/40">
                  <div className="text-[10px] font-mono text-[#C7A45A] uppercase tracking-wider mb-1">
                    Ideal For
                  </div>
                  <div className="text-xs text-slate-400">{m.bestFor}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Services Directory with Category Filters */}
      <div className="max-w-7xl mx-auto px-6 mb-20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="text-xs font-mono text-[#C7A45A] uppercase tracking-wider mb-1">
              Active Practice Roster
            </div>
            <h2 className="text-2xl font-bold text-white font-heading">
              Our 10 Core Consulting Practices
            </h2>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#C7A45A] text-[#08090C] font-semibold'
                    : 'bg-[#171A20] text-slate-400 hover:text-white border border-[#303744]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredServices.map((service) => (
            <div
              key={service.id}
              className="bg-[#171A20] border border-[#303744] hover:border-[#C7A45A]/60 transition-all rounded-xl p-7 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <span className="text-[10px] font-mono text-[#C7A45A] uppercase px-2 py-0.5 rounded bg-[#081D3A] border border-[#303744]">
                      {service.category}
                    </span>
                    <h3 className="text-xl font-bold text-white group-hover:text-[#C7A45A] transition-colors mt-2">
                      {service.name}
                    </h3>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-lg font-bold text-white font-mono">
                      {currencyMode === 'INR' 
                        ? formatCurrency(service.startingPriceINR, 'INR')
                        : formatCurrency(service.startingPriceUSD, 'USD')}
                    </div>
                    <div className="text-[10px] text-slate-400 uppercase font-mono">
                      {service.pricingModel} Model
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed mb-6">
                  {service.description}
                </p>

                {/* Key Deliverables */}
                <div className="mb-6">
                  <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-2.5">
                    Core Mandate Deliverables
                  </div>
                  <ul className="space-y-1.5">
                    {service.deliverables.map((deliv, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                        <CheckCircle2 size={13} className="text-[#C7A45A] shrink-0 mt-0.5" />
                        <span>{deliv}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Bar */}
              <div className="pt-5 border-t border-[#303744]/60 flex items-center justify-between">
                <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
                  <ShieldCheck size={13} className="text-[#C7A45A]" />
                  <span>NDA Protected Engagement</span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => onOpenContact(`Inquiry regarding ${service.name} (${service.pricingModel} model)`)}
                    className="text-xs font-semibold text-[#C7A45A] hover:text-[#d5b367] flex items-center gap-1 transition-colors"
                  >
                    <span>Request Proposal</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Comprehensive Rate Card Banner */}
      <div className="max-w-7xl mx-auto px-6 mb-20">
        <div className="bg-gradient-to-r from-[#081D3A] via-[#171A20] to-[#08090C] border border-[#C7A45A]/40 rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-[#C7A45A] uppercase tracking-wider">
              <Sparkles size={14} />
              <span>Granular 100-Item Advisory Catalog Available</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold text-white font-heading">
              Need a Custom Scope or Modular Rate Card?
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Explore our full transparent 100-item consulting rate card with transparent pricing tiers 
              (Executive, Senior Partner, Specialist, Growth, Strategy Sprint) and an interactive scope estimator.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0 w-full lg:w-auto">
            <button
              onClick={() => onNavigate('pricing')}
              className="w-full sm:w-auto px-6 py-3.5 bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] text-xs font-semibold uppercase tracking-wider rounded transition-colors text-center shadow-lg"
            >
              Open 100-Item Rate Card
            </button>
            <button
              onClick={() => onNavigate('booking')}
              className="w-full sm:w-auto px-6 py-3.5 bg-transparent hover:bg-white/5 border border-[#303744] hover:border-white text-white text-xs font-semibold uppercase tracking-wider rounded transition-colors text-center"
            >
              Book Discovery Session
            </button>
          </div>
        </div>
      </div>

      {/* Cross-Border Client Assurance */}
      <div className="max-w-7xl mx-auto px-6">
        <div className="bg-[#171A20] border border-[#303744] rounded-xl p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[#C7A45A] font-semibold text-sm">
                <Globe2 size={16} />
                <span>International Invoicing & Multi-Currency</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Direct invoicing in USD, GBP, EUR, AED, CAD, and AUD with SWIFT wire transfers, Stripe Corporate, or local domestic banking in India (INR with GST compliance).
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[#C7A45A] font-semibold text-sm">
                <FileText size={16} />
                <span>Mutual NDA & IP Rights Assignment</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                All client communications are bound by rigorous mutual non-disclosure agreements. Complete intellectual property rights transfer to the client upon milestone payment.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[#C7A45A] font-semibold text-sm">
                <Clock size={16} />
                <span>Synchronized International Timezones</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Operating hubs support regular communication across Indian Standard Time (IST), Eastern Time (EST/EDT), Pacific Time (PST/PDT), GMT/BST, and Gulf Standard Time (GST).
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
