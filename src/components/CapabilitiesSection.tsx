import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PageId } from '../types';
import { PILLARS } from '../data/content';
import { ArrowRight, Compass, ShieldCheck } from 'lucide-react';

interface CapabilitiesSectionProps {
  onNavigate: (page: PageId) => void;
  onOpenContact: () => void;
}

export const CapabilitiesSection: React.FC<CapabilitiesSectionProps> = ({
  onNavigate,
  onOpenContact,
}) => {
  const [filterPillar, setFilterPillar] = useState<'all' | 'strategy' | 'creativity' | 'transformation'>('all');

  const filteredPillars = filterPillar === 'all' 
    ? PILLARS 
    : PILLARS.filter(p => p.id === filterPillar);

  return (
    <section className="w-full bg-[#08090C] py-24 border-b border-[#303744]/40 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
        >
          <div className="space-y-3 max-w-2xl">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] flex items-center gap-2">
              <Compass size={14} />
              <span>05. CAPABILITIES PREVIEW</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Built around what moves <span className="text-[#C7A45A]">business forward.</span>
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              We focus exclusively on areas where strategic clarity, brand distinction, and systems 
              automation unlock demonstrable economic outcomes.
            </p>
          </div>

          {/* Interactive Filter Controls */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#171A20] border border-[#303744]/70 rounded-lg shrink-0">
            {(
              [
                { id: 'all', label: 'All Capabilities' },
                { id: 'strategy', label: 'Strategy' },
                { id: 'creativity', label: 'Creativity' },
                { id: 'transformation', label: 'Transformation' },
              ] as const
            ).map((tab) => {
              const isActive = filterPillar === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setFilterPillar(tab.id)}
                  className={`relative px-3.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                    isActive ? 'text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="atlas-cap-filter"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute inset-0 bg-[#123B73] rounded border border-[#C7A45A]/30 shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Capabilities Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={filterPillar}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-12"
          >
            {filteredPillars.map((pillar) => (
              <div key={pillar.id} className="space-y-6">
                {/* Category subhead */}
                <div className="flex items-center gap-3 text-xs tracking-wider uppercase font-semibold text-slate-300 border-b border-[#303744]/40 pb-2.5">
                  <span className="text-[#C7A45A] font-mono">{pillar.number}</span>
                  <span>{pillar.title} &mdash; {pillar.headline}</span>
                </div>

                {/* Grid of services */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {pillar.services.map((svc, idx) => (
                    <motion.div
                      key={svc.name}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.12 }}
                      transition={{ duration: 0.4, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                      className="bg-[#171A20] border border-[#303744]/60 hover:border-[#C7A45A]/50 rounded-lg p-6 flex flex-col justify-between transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/40 group"
                    >
                      <div>
                        <div className="text-[11px] font-mono text-[#C7A45A] mb-2">
                          {pillar.id.toUpperCase()} · 0{idx + 1}
                        </div>
                        <h3 className="text-base font-bold text-white mb-2 font-heading group-hover:text-[#C7A45A] transition-colors">
                          {svc.name}
                        </h3>
                        <p className="text-xs text-slate-300 leading-relaxed mb-4">
                          {svc.description}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-[#303744]/30">
                        <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1.5">
                          Key Deliverables:
                        </div>
                        <ul className="space-y-1.5 text-[11px] text-slate-300">
                          {svc.outcomes.map((item, oIdx) => (
                            <li key={oIdx} className="flex items-center gap-2">
                              <span className="w-2 h-[1px] bg-[#C7A45A] shrink-0" />
                              <span className="truncate">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Bottom Conversion Strip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45 }}
          className="mt-16 bg-[#171A20] border border-[#303744] rounded-lg p-8 flex flex-col sm:flex-row items-center justify-between gap-6"
        >
          <div className="space-y-1 text-center sm:text-left">
            <div className="text-white font-bold text-base flex items-center justify-center sm:justify-start gap-2">
              <ShieldCheck size={16} className="text-[#C7A45A]" />
              <span>Tailored Advisory & Execution Scopes</span>
            </div>
            <p className="text-xs text-slate-300">
              Only publish services Atlas is equipped and prepared to deliver with uncompromising standards.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              onClick={() => onNavigate('capabilities')}
              className="text-xs font-semibold uppercase tracking-wider text-[#C7A45A] hover:text-[#d5b367] transition-colors cursor-pointer inline-flex items-center gap-1"
            >
              <span>View Full Scope Matrix</span>
              <ArrowRight size={13} />
            </button>
            <button
              onClick={onOpenContact}
              className="px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-[#08090C] bg-[#C7A45A] hover:bg-[#d5b367] transition-all rounded cursor-pointer"
            >
              Discuss Your Scope
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
