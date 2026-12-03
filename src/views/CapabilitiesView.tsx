import React, { useState } from 'react';
import { PageId } from '../types';
import { PILLARS } from '../data/content';
import { ArrowRight, CheckCircle2, ChevronDown, Compass, FileCheck, Layers, Sparkles } from 'lucide-react';

interface CapabilitiesViewProps {
  onNavigate: (page: PageId) => void;
  onOpenContact: () => void;
}

export const CapabilitiesView: React.FC<CapabilitiesViewProps> = ({
  onNavigate,
  onOpenContact,
}) => {
  const [selectedPillarId, setSelectedPillarId] = useState<string>('all');
  const [expandedService, setExpandedService] = useState<string | null>(null);

  const displayedPillars = selectedPillarId === 'all'
    ? PILLARS
    : PILLARS.filter((p) => p.id === selectedPillarId);

  return (
    <div className="w-full bg-[#08090C] min-h-screen">
      {/* Hero Header */}
      <section className="py-20 md:py-28 border-b border-[#303744]/40 atlas-grid-bg relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="max-w-3xl space-y-6">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] flex items-center gap-2">
              <Layers size={14} />
              <span>CAPABILITIES & PRACTICE AREAS</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-[1.08] text-balance">
              Strategic architecture. <br />
              <span className="text-[#C7A45A]">Measurable execution.</span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 leading-relaxed">
              We design and execute integrated engagements across Strategy, Creativity, 
              and Transformation. Each offering is scoped around clear economic outcomes.
            </p>

            {/* Filter Buttons */}
            <div className="pt-4 flex flex-wrap items-center gap-2">
              <button
                onClick={() => setSelectedPillarId('all')}
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded transition-colors cursor-pointer ${
                  selectedPillarId === 'all'
                    ? 'bg-[#123B73] text-white'
                    : 'bg-[#171A20] text-slate-400 hover:text-white border border-[#303744]'
                }`}
              >
                All Practices
              </button>
              {PILLARS.map((pillar) => (
                <button
                  key={pillar.id}
                  onClick={() => setSelectedPillarId(pillar.id)}
                  className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded transition-colors cursor-pointer ${
                    selectedPillarId === pillar.id
                      ? 'bg-[#123B73] text-white'
                      : 'bg-[#171A20] text-slate-400 hover:text-white border border-[#303744]'
                  }`}
                >
                  <span className="text-[#C7A45A] mr-1.5 font-mono">{pillar.number}</span>
                  {pillar.title}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pillars Breakdown */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6 space-y-24">
          {displayedPillars.map((pillar) => (
            <div key={pillar.id} className="space-y-8 scroll-mt-24" id={pillar.id}>
              {/* Pillar Header Card */}
              <div className="bg-[#171A20] border border-[#303744] rounded-xl p-8 sm:p-12 relative overflow-hidden">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-8 space-y-4">
                    <div className="flex items-center gap-3 text-xs font-mono text-[#C7A45A]">
                      <span>PILLAR {pillar.number}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-400">{pillar.tagline}</span>
                    </div>

                    <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-heading">
                      {pillar.title}: {pillar.headline}
                    </h2>

                    <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
                      {pillar.description}
                    </p>
                  </div>

                  <div className="lg:col-span-4 flex lg:justify-end">
                    <div className="w-full sm:w-auto p-4 bg-[#08090C] border border-[#303744] rounded-lg text-center space-y-2">
                      <div className="text-xs font-mono text-slate-400 uppercase">Engagement Model</div>
                      <div className="text-white font-semibold text-sm">Sprint or Retainer Advisory</div>
                      <button
                        onClick={onOpenContact}
                        className="mt-2 w-full py-2 px-3 text-xs font-semibold uppercase tracking-wider bg-[#C7A45A] text-[#08090C] rounded hover:bg-[#d5b367] transition-colors cursor-pointer"
                      >
                        Inquire for {pillar.title}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Service Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {pillar.services.map((svc, sIdx) => {
                  const key = `${pillar.id}-${sIdx}`;
                  const isExpanded = expandedService === key;

                  return (
                    <div
                      key={sIdx}
                      className="bg-[#171A20] border border-[#303744]/60 hover:border-[#C7A45A]/40 rounded-lg p-6 sm:p-8 flex flex-col justify-between transition-colors"
                    >
                      <div>
                        <div className="text-xs font-mono text-[#C7A45A] mb-2">
                          PRACTICE {pillar.number}.0{sIdx + 1}
                        </div>

                        <h3 className="text-xl font-bold text-white mb-3 font-heading">
                          {svc.name}
                        </h3>

                        <p className="text-sm text-slate-300 leading-relaxed mb-6">
                          {svc.description}
                        </p>
                      </div>

                      <div className="pt-6 border-t border-[#303744]/40">
                        <div className="text-xs uppercase tracking-wider font-semibold text-slate-400 mb-3">
                          Verified Deliverables & Outputs:
                        </div>
                        <ul className="space-y-2 text-xs text-slate-200">
                          {svc.outcomes.map((out, oIdx) => (
                            <li key={oIdx} className="flex items-center gap-2">
                              <CheckCircle2 size={14} className="text-[#C7A45A] shrink-0" />
                              <span>{out}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Scope Builder CTA */}
      <section className="py-20 border-t border-[#303744]/40 bg-[#081D3A]/20">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-6">
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A]">
            INTEGRATED PRACTICE SCOPES
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Need a cross-pillar transformation mandate?
          </h2>
          <p className="text-base text-slate-300 leading-relaxed max-w-2xl mx-auto">
            Most of our highest-impact client engagements combine Strategy (where to compete) 
            with Creativity (distinctive brand authority) and Transformation (automated execution).
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => onNavigate('pricing')}
              className="w-full sm:w-auto px-6 py-3.5 text-xs font-semibold tracking-wider uppercase text-white bg-[#171A20] hover:bg-[#303744] border border-[#303744] hover:border-[#C7A45A] transition-all rounded cursor-pointer"
            >
              View 100-Service Rate Card & Packages
            </button>
            <button
              onClick={onOpenContact}
              className="w-full sm:w-auto px-8 py-3.5 text-xs font-semibold tracking-wider uppercase text-[#08090C] bg-[#C7A45A] hover:bg-[#d5b367] transition-all rounded shadow-md cursor-pointer"
            >
              Request Custom Advisory Scope
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
