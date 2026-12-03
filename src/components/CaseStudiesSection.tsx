import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CASE_STUDIES } from '../data/content';
import { Award, CheckCircle2, ChevronRight } from 'lucide-react';
import executiveHorizonImg from '../assets/images/atlas_executive_horizon_1795014769865.jpg';

export const CaseStudiesSection: React.FC = () => {
  const [selectedCaseId, setSelectedCaseId] = useState<string>(CASE_STUDIES[0].id);

  const activeCase = CASE_STUDIES.find((c) => c.id === selectedCaseId) || CASE_STUDIES[0];

  return (
    <section className="w-full bg-[#08090C] py-24 border-b border-[#303744]/40 relative">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl mb-14 space-y-4"
        >
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] flex items-center gap-2">
            <Award size={14} />
            <span>07. VERIFIED PROOF OF IMPACT</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Evidence over assertions.
          </h2>
          <p className="text-slate-300 text-base leading-relaxed">
            Credibility in strategy and transformation is built on measurable outcomes. 
            All featured engagements reflect verified business outcomes delivered under authorized client protocols.
          </p>
        </motion.div>

        {/* 2-Column Split: Selector List & In-Depth Case Review */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Project Selector Cards */}
          <div className="lg:col-span-5 space-y-4">
            {CASE_STUDIES.map((c, idx) => {
              const isSelected = c.id === selectedCaseId;
              return (
                <motion.button
                  key={c.id}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  onClick={() => setSelectedCaseId(c.id)}
                  className={`w-full text-left p-6 rounded-lg border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#171A20] border-[#C7A45A] shadow-lg shadow-[#C7A45A]/5'
                      : 'bg-[#08090C] border-[#303744]/60 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono text-[#C7A45A] mb-2">
                    <span>{c.industry}</span>
                    <ChevronRight size={14} className={isSelected ? 'text-[#C7A45A]' : 'text-slate-400'} />
                  </div>
                  <h3 className="text-base font-bold text-white mb-2 font-heading">
                    {c.title}
                  </h3>
                  <div className="text-xs text-slate-300 font-mono">
                    Client: {c.client}
                  </div>
                  <div className="mt-3 text-xs font-semibold text-[#C7A45A] flex items-center gap-2">
                    <span className="w-2 h-[2px] bg-[#C7A45A]" />
                    <span>{c.metricHeadline}</span>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Right Column: Case Deep Dive */}
          <div className="lg:col-span-7 bg-[#171A20] border border-[#303744] rounded-xl overflow-hidden shadow-2xl">
            {/* High-DPI Architectural Dossier Banner */}
            <div className="relative aspect-[21/7] w-full overflow-hidden border-b border-[#303744]">
              <img
                src={executiveHorizonImg}
                alt="Atlas executive advisory briefing pavilion"
                className="w-full h-full object-cover object-center opacity-70"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#171A20] via-[#171A20]/50 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute bottom-4 left-8 right-8 flex items-center justify-between text-[11px] font-mono text-slate-300">
                <span className="text-[#C7A45A] tracking-[0.2em] uppercase">
                  ENGAGEMENT RECORD · ATL-{activeCase.id.slice(0, 4).toUpperCase()}
                </span>
                <span className="text-slate-400 uppercase hidden sm:inline">
                  VERIFIED CLIENT MANDATE
                </span>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeCase.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="p-8 sm:p-10 space-y-8"
              >
                <div>
                  <div className="flex items-center gap-3 text-xs font-mono text-slate-400 mb-2">
                    <span>CASE DOSSIER</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#C7A45A]">{activeCase.industry}</span>
                  </div>
                  <h3 className="text-2xl font-bold text-white font-heading mb-2">
                    {activeCase.title}
                  </h3>
                  <div className="text-xs text-slate-400 font-mono">
                    Engagement Partner: {activeCase.client}
                  </div>
                </div>

                {/* Metric Banner */}
                <div className="p-5 bg-[#081D3A]/60 border border-[#123B73] rounded-lg">
                  <div className="text-xs uppercase tracking-wider font-semibold text-[#C7A45A] mb-1">
                    Verified Outcome
                  </div>
                  <div className="text-xl sm:text-2xl font-bold text-white font-heading mb-1">
                    {activeCase.metricHeadline}
                  </div>
                  <div className="text-xs text-slate-300">
                    {activeCase.metricContext}
                  </div>
                </div>

                {/* Challenge & Approach */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed">
                  <div className="space-y-2">
                    <div className="font-semibold uppercase tracking-wider text-slate-400 font-mono text-[11px]">
                      01 / The Challenge
                    </div>
                    <p className="text-slate-300 bg-[#08090C] p-4 rounded border border-[#303744]/40">
                      {activeCase.challenge}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="font-semibold uppercase tracking-wider text-slate-400 font-mono text-[11px]">
                      02 / Strategic Approach
                    </div>
                    <p className="text-slate-300 bg-[#08090C] p-4 rounded border border-[#303744]/40">
                      {activeCase.approach}
                    </p>
                  </div>
                </div>

                {/* Work Delivered */}
                <div className="space-y-3">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">
                    Delivered Capabilities & Workstreams:
                  </div>
                  <div className="space-y-2 text-xs">
                    {activeCase.delivered.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2.5 text-slate-200">
                        <CheckCircle2 size={14} className="text-[#C7A45A] shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#303744]/40 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                  <span>SECURITY PROTOCOL: VERIFIED PUBLIC RECORD</span>
                  <span>ENGAGEMENT CODE: ATL-{activeCase.id.slice(0, 4).toUpperCase()}</span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
