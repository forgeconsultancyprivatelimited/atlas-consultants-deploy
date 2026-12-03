import React, { useState } from 'react';
import { PageId } from '../types';
import { 
  Building2, 
  ArrowRight, 
  CheckCircle2, 
  TrendingUp, 
  Compass, 
  Globe2, 
  Layers, 
  Cpu, 
  Sparkles,
  BarChart2,
  Calendar,
  Lock
} from 'lucide-react';

interface PortfolioViewProps {
  onNavigate: (page: PageId) => void;
  onOpenContact: (prefillNote?: string) => void;
}

export const PortfolioView: React.FC<PortfolioViewProps> = ({ onNavigate, onOpenContact }) => {
  const [selectedIndustry, setSelectedIndustry] = useState<string>('All');

  const industries = ['All', 'Cross-Border SaaS', 'Fintech & Banking', 'Industrial Manufacturing', 'HealthTech', 'D2C Retail'];

  const caseStudies = [
    {
      id: 'cs-1',
      title: 'Cross-Border Expansion & Unit Economics Architecture',
      client: 'Vanguard Cloud Infrastructure (India & USA)',
      industry: 'Cross-Border SaaS',
      challenge: 'High customer churn in North American accounts, disconnected pricing tiers between Indian domestic and US enterprise contracts, and unstandardized sales collateral.',
      approach: 'Restructured corporate product architecture, deployed dual-region pricing governance, rebuilt enterprise collateral, and institutionalized quarterly executive QBR frameworks.',
      metricHeadline: '+310%',
      metricLabel: 'US Enterprise Pipeline Growth',
      secondaryMetric: '42% decrease in CAC across mid-market accounts within 6 months',
      delivered: [
        'Multi-currency pricing framework & contract governance',
        'Enterprise sales playbooks & ICP definition for US buyers',
        'Sales engineering handover automation',
        'Executive pitch deck & investor narrative audit',
      ],
    },
    {
      id: 'cs-2',
      title: 'AI Intelligent Document Processing & Operations Overhaul',
      client: 'Meridian Capital Financial Services',
      industry: 'Fintech & Banking',
      challenge: '4-day loan underwriting turnaround times caused by manual verification of GST returns, bank statements, and cross-border vendor ledgers.',
      approach: 'Engineered automated AI extraction pipelines with human-in-the-loop exception handling, integrated risk scoring models, and revamped borrower self-service portals.',
      metricHeadline: '85%',
      metricLabel: 'Turnaround Time Compression',
      secondaryMetric: 'From 96 hours to 4.2 hours average loan underwriting decisioning',
      delivered: [
        'Custom OCR & GenAI document extraction pipelines',
        'Real-time fraud anomaly detection engine',
        'Compliance audit dashboard & regulatory trail',
        'End-to-end staff change management and training sprint',
      ],
    },
    {
      id: 'cs-3',
      title: 'Global Brand Repositioning & Category Creation',
      client: 'Aegis Industrial Systems (UK, UAE & India)',
      industry: 'Industrial Manufacturing',
      challenge: 'Perceived as a commoditized contract manufacturer rather than an engineering solutions partner, restricting gross margins to sub-14%.',
      approach: 'Complete brand identity reconstruction, executive positioning pivot, creation of the "Autonomous Assembly" proprietary category, and international launch collateral.',
      metricHeadline: '3.4x',
      metricLabel: 'Gross Margin Expansion',
      secondaryMetric: 'Won 3 global Tier-1 automotive contracts valued at $18.5M',
      delivered: [
        'Complete brand identity system & comprehensive design tokens',
        'Category positioning whitepaper & thought leadership monograph',
        'Interactive 3D product simulation portal for trade expos',
        'Global brand guidelines & tone of voice governance',
      ],
    },
    {
      id: 'cs-4',
      title: 'Supply Chain Resiliency & Multi-Channel Inventory Engine',
      client: 'Kalyan Logistics & Retail Group',
      industry: 'D2C Retail',
      challenge: 'Stock-outs during peak seasonal surges resulting in ₹4.2 Cr in lost quarterly gross merchandise value and high third-party warehousing penalties.',
      approach: 'Deployed dynamic safety-stock algorithms, integrated regional fulfillment centers with unified ERP inventory APIs, and renegotiated key SLA freight contracts.',
      metricHeadline: '99.4%',
      metricLabel: 'Order Fulfillment SLA',
      secondaryMetric: '₹3.1 Cr annual freight cost reduction through route optimization',
      delivered: [
        'Predictive demand planning algorithm & safety stock models',
        'Unified ERP inventory synchronizer across 14 warehouses',
        'Carrier freight SLA renegotiation matrix',
        'Real-time supply chain operational control dashboard',
      ],
    },
    {
      id: 'cs-5',
      title: 'Healthcare Regulatory Compliance & Telehealth Platform Pivot',
      client: 'PulseCore Health Sciences (USA & Canada)',
      industry: 'HealthTech',
      challenge: 'Fragmented patient records across legacy EMRs created HIPAA/PIPEDA liability and prevented scaling asynchronous specialist consultations.',
      approach: 'Architected HIPAA-compliant microservices layer, standardized FHIR patient records data pipeline, and revamped digital mobile specialist consultation UX.',
      metricHeadline: '120k+',
      metricLabel: 'Active Monthly Patients',
      secondaryMetric: 'Zero audit compliance warnings across US and Canadian health authorities',
      delivered: [
        'FHIR compliant patient records abstraction layer',
        'Telehealth Web & Mobile patient experience overhaul',
        'HIPAA, SOC-2, and PIPEDA compliance architecture certification',
        'Provider scheduling & instant clinical note-taking tool',
      ],
    },
  ];

  const filteredCaseStudies = selectedIndustry === 'All'
    ? caseStudies
    : caseStudies.filter((cs) => cs.industry === selectedIndustry);

  return (
    <div className="min-h-screen bg-[#08090C] text-[#F3F5F8] pt-28 pb-24">
      {/* Top Header */}
      <div className="max-w-7xl mx-auto px-6 mb-16">
        <div className="flex items-center gap-2 text-xs font-mono text-[#C7A45A] uppercase tracking-wider mb-4">
          <BarChart2 size={14} />
          <span>Proven Outcomes & Case Studies</span>
          <span className="text-slate-600">/</span>
          <span>Enterprise Transformations</span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#303744]/40">
          <div className="max-w-3xl">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white font-heading tracking-tight leading-tight mb-4">
              Strategic Case Studies & Transformation Portfolio
            </h1>
            <p className="text-base text-slate-300 leading-relaxed">
              We do not measure success by slide decks or advisory opinions. We measure it by structural market share, 
              compressed cycle times, expanded gross margins, and permanent competitive moats.
            </p>
          </div>

          <button
            onClick={() => onNavigate('booking')}
            className="px-6 py-3 bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] text-xs font-semibold uppercase tracking-wider rounded transition-colors flex items-center gap-2 shadow-sm shrink-0"
          >
            <Calendar size={14} />
            <span>Book Strategy Session</span>
          </button>
        </div>
      </div>

      {/* Industry Filter Buttons */}
      <div className="max-w-7xl mx-auto px-6 mb-12">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono text-slate-400 uppercase mr-2">Filter By Sector:</span>
          {industries.map((ind) => (
            <button
              key={ind}
              onClick={() => setSelectedIndustry(ind)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                selectedIndustry === ind
                  ? 'bg-[#C7A45A] text-[#08090C] font-semibold'
                  : 'bg-[#171A20] text-slate-400 hover:text-white border border-[#303744]'
              }`}
            >
              {ind}
            </button>
          ))}
        </div>
      </div>

      {/* Case Studies List */}
      <div className="max-w-7xl mx-auto px-6 space-y-12 mb-20">
        {filteredCaseStudies.map((study) => (
          <div
            key={study.id}
            className="bg-[#171A20] border border-[#303744] hover:border-[#C7A45A]/50 transition-all rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row gap-10 items-stretch"
          >
            {/* Left Column: Challenge & Approach */}
            <div className="flex-1 space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-[10px] font-mono text-[#C7A45A] uppercase px-2.5 py-1 rounded bg-[#081D3A] border border-[#303744]">
                    {study.industry}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    {study.client}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-white font-heading leading-snug">
                  {study.title}
                </h2>
              </div>

              <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
                <div>
                  <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                    The Critical Challenge
                  </div>
                  <p>{study.challenge}</p>
                </div>

                <div>
                  <div className="text-[10px] font-mono text-[#C7A45A] uppercase tracking-wider mb-1">
                    The Atlas Strategic Approach
                  </div>
                  <p>{study.approach}</p>
                </div>
              </div>

              {/* Deliverables List */}
              <div className="pt-4 border-t border-[#303744]/60">
                <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-2.5">
                  Core Mandate Deliverables
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {study.delivered.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                      <CheckCircle2 size={13} className="text-[#C7A45A] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Quantitative Impact Card */}
            <div className="w-full lg:w-80 bg-[#08090C] border border-[#303744] rounded-xl p-6 sm:p-8 flex flex-col justify-between shrink-0">
              <div className="space-y-4">
                <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                  Measurable Impact
                </div>
                <div>
                  <div className="text-4xl sm:text-5xl font-black text-[#C7A45A] font-heading tracking-tight">
                    {study.metricHeadline}
                  </div>
                  <div className="text-sm font-bold text-white mt-1">
                    {study.metricLabel}
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed pt-3 border-t border-[#303744]">
                  {study.secondaryMetric}
                </p>
              </div>

              <div className="pt-6">
                <button
                  onClick={() => onOpenContact(`Inquiry regarding case study: ${study.title}`)}
                  className="w-full py-2.5 bg-[#171A20] hover:bg-[#303744] text-white border border-[#303744] hover:border-[#C7A45A]/50 text-xs font-semibold uppercase tracking-wider rounded transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Explore Similar Brief</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* NDA & Confidentiality Monograph */}
      <div className="max-w-7xl mx-auto px-6">
        <div className="bg-[#171A20] border border-[#303744] rounded-xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-[#081D3A] border border-[#303744] flex items-center justify-center text-[#C7A45A] shrink-0">
              <Lock size={22} />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Client Anonymity & Strict NDA Protocols</h3>
              <p className="text-xs text-slate-400 leading-relaxed max-w-2xl mt-1">
                Certain proprietary enterprise restructuring, M&A integrations, and competitive positioning mandates 
                remain strictly anonymized under binding non-disclosure covenants. Full verifiable references available upon partner approval.
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigate('contact')}
            className="px-6 py-3 bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] text-xs font-semibold uppercase tracking-wider rounded transition-colors whitespace-nowrap cursor-pointer shadow-md"
          >
            Request Private Dossier
          </button>
        </div>
      </div>
    </div>
  );
};
