import React, { useState } from 'react';
import { PageId } from '../types';
import { ATLAS_METHOD } from '../data/content';
import { ArrowRight, CheckCircle2, ChevronRight, Compass, ShieldCheck } from 'lucide-react';

interface ApproachViewProps {
  onNavigate: (page: PageId) => void;
  onOpenContact: () => void;
}

export const ApproachView: React.FC<ApproachViewProps> = ({
  onNavigate,
  onOpenContact,
}) => {
  const [activeStep, setActiveStep] = useState<number>(0);

  return (
    <div className="w-full bg-[#08090C] min-h-screen">
      {/* Hero Header */}
      <section className="py-20 md:py-28 border-b border-[#303744]/40 atlas-grid-bg relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="max-w-3xl space-y-6">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] flex items-center gap-2">
              <Compass size={14} />
              <span>THE ATLAS METHOD</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-[1.08] text-balance">
              The Atlas Method. <br />
              <span className="text-[#C7A45A]">Direction to execution.</span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 leading-relaxed">
              We replace guesswork with a five-stage strategic journey designed to move companies 
              from ambiguous complexity to disciplined, scalable operational performance.
            </p>
          </div>
        </div>
      </section>

      {/* Stage-by-Stage Detailed Breakdown */}
      <section className="py-20 border-b border-[#303744]/40">
        <div className="max-w-7xl mx-auto px-6 space-y-16">
          {ATLAS_METHOD.map((stage, idx) => (
            <div
              key={stage.number}
              className="bg-[#171A20] border border-[#303744] rounded-xl p-8 sm:p-12 relative overflow-hidden"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Stage Header & Overview */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded bg-[#C7A45A] text-[#08090C] font-mono font-bold text-base flex items-center justify-center">
                      {stage.number}
                    </span>
                    <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">
                      STAGE 0{idx + 1} OF 05
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
                    {stage.name}
                  </h2>

                  <div className="text-sm font-semibold text-[#C7A45A]">
                    {stage.summary}
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed">
                    {stage.description}
                  </p>

                  <div className="p-4 bg-[#08090C] border border-[#303744] rounded text-xs space-y-1">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                      Phase Milestone Output
                    </div>
                    <div className="text-white font-bold text-sm">
                      {stage.deliverable}
                    </div>
                  </div>
                </div>

                {/* Stage Activities & Protocols */}
                <div className="lg:col-span-7 space-y-4 lg:border-l lg:border-[#303744]/50 lg:pl-8">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Execution Activities & Workstreams:
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {stage.keyActivities.map((act, aIdx) => (
                      <div
                        key={aIdx}
                        className="p-4 bg-[#08090C]/80 border border-[#303744]/40 rounded-lg text-xs flex items-start gap-3"
                      >
                        <CheckCircle2 size={15} className="text-[#C7A45A] mt-0.5 shrink-0" />
                        <span className="text-slate-200">{act}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                    <span>GOVERNANCE GATE: EXECUTIVE SIGN-OFF REQUIRED</span>
                    <span>ATLAS METHOD PROTOCOL V1.0</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Engagement Readiness */}
      <section className="py-20 bg-[#081D3A]/20">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-6">
          <ShieldCheck size={36} className="text-[#C7A45A] mx-auto" />
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-heading">
            Ready to initiate Stage 01?
          </h2>
          <p className="text-base text-slate-300 max-w-xl mx-auto">
            Engagements commence with a focused 2-week Diagnostic Immersion to audit your 
            organization's strategic positioning, market headwinds, and operational friction.
          </p>
          <div>
            <button
              onClick={onOpenContact}
              className="px-8 py-3.5 text-xs font-semibold uppercase tracking-wider bg-[#C7A45A] text-[#08090C] hover:bg-[#d5b367] transition-all rounded shadow-md cursor-pointer"
            >
              Request Diagnostic Immersion Briefing
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
