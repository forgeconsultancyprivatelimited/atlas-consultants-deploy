import React, { useState } from 'react';
import { PageId } from '../types';
import { INDUSTRIES } from '../data/content';
import { AlertCircle, ArrowRight, Building2, CheckCircle2, Compass, Layers } from 'lucide-react';

interface IndustriesViewProps {
  onNavigate: (page: PageId) => void;
  onOpenContact: () => void;
}

export const IndustriesView: React.FC<IndustriesViewProps> = ({
  onNavigate,
  onOpenContact,
}) => {
  const [selectedIndustryId, setSelectedIndustryId] = useState<string>(INDUSTRIES[0].id);

  const activeIndustry = INDUSTRIES.find((i) => i.id === selectedIndustryId) || INDUSTRIES[0];

  return (
    <div className="w-full bg-[#08090C] min-h-screen">
      {/* Hero Header */}
      <section className="py-20 md:py-28 border-b border-[#303744]/40 atlas-grid-bg relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="max-w-3xl space-y-6">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] flex items-center gap-2">
              <Building2 size={14} />
              <span>INDUSTRY EXPERTISE</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-[1.08] text-balance">
              Tailored relevance. <br />
              <span className="text-[#C7A45A]">Specialized acumen.</span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 leading-relaxed">
              Every vertical possesses distinct economic pressures, regulatory guardrails, 
              and commercial structures. We build bespoke solutions aligned with domain dynamics.
            </p>
          </div>
        </div>
      </section>

      {/* Industries Showcase */}
      <section className="py-20 border-b border-[#303744]/40">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Selector Column */}
            <div className="lg:col-span-4 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 font-mono">
                Select Sector Focus:
              </div>
              {INDUSTRIES.map((ind) => {
                const isSelected = ind.id === selectedIndustryId;
                return (
                  <button
                    key={ind.id}
                    onClick={() => setSelectedIndustryId(ind.id)}
                    className={`w-full text-left p-5 rounded-lg border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#171A20] border-[#C7A45A] shadow-md'
                        : 'bg-[#08090C] border-[#303744]/60 hover:border-slate-500'
                    }`}
                  >
                    <div className="text-xs font-mono text-[#C7A45A] mb-1">
                      SECTOR // {ind.id.toUpperCase()}
                    </div>
                    <div className="text-sm font-bold text-white font-heading">
                      {ind.title}
                    </div>
                    <div className="text-xs text-slate-400 mt-1 line-clamp-1">
                      {ind.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Industry Deep Dive */}
            <div className="lg:col-span-8 bg-[#171A20] border border-[#303744] rounded-xl p-8 sm:p-12 space-y-8 shadow-2xl">
              <div>
                <div className="text-xs font-mono text-[#C7A45A] uppercase tracking-wider mb-2">
                  INDUSTRY ANALYSIS DOSSIER
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mb-2">
                  {activeIndustry.title}
                </h2>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  {activeIndustry.overview}
                </p>
              </div>

              {/* 2-Column Split: Challenges & Focus */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#303744]/40">
                {/* Challenges */}
                <div className="space-y-3">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono flex items-center gap-1.5">
                    <AlertCircle size={13} className="text-amber-400" />
                    <span>Sector-Specific Headwinds</span>
                  </div>
                  <div className="space-y-2">
                    {activeIndustry.keyChallenges.map((ch, idx) => (
                      <div key={idx} className="p-3 bg-[#08090C] rounded border border-[#303744]/40 text-xs text-slate-300">
                        {ch}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Focus */}
                <div className="space-y-3">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-[#C7A45A]" />
                    <span>Atlas Strategic Playbook</span>
                  </div>
                  <div className="space-y-2">
                    {activeIndustry.strategicFocus.map((sf, idx) => (
                      <div key={idx} className="p-3 bg-[#08090C] rounded border border-[#303744]/40 text-xs text-slate-300 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#C7A45A] mt-1 shrink-0" />
                        <span>{sf}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Real World Impact Case */}
              <div className="p-5 bg-[#081D3A]/50 border border-[#123B73] rounded-lg space-y-1 text-xs">
                <div className="text-[#C7A45A] font-mono text-[10px] uppercase font-semibold">
                  Representative Engagement Impact
                </div>
                <div className="text-white font-medium text-sm">
                  {activeIndustry.impactExample}
                </div>
              </div>

              {/* CTA row */}
              <div className="pt-4 border-t border-[#303744]/40 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-mono">
                  SPECIALIZED PRACTICE ADVISORY
                </span>
                <button
                  onClick={onOpenContact}
                  className="px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#08090C] bg-[#C7A45A] hover:bg-[#d5b367] transition-all rounded cursor-pointer"
                >
                  Schedule Industry Consultation
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
