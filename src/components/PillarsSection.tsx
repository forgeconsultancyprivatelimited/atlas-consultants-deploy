import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PageId } from '../types';
import { PILLARS } from '../data/content';
import { ArrowRight, CheckCircle2, Layers } from 'lucide-react';

interface PillarsSectionProps {
  onNavigate: (page: PageId) => void;
}

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const PillarsSection: React.FC<PillarsSectionProps> = ({ onNavigate }) => {
  const [activePillarId, setActivePillarId] = useState<string>('strategy');
  const activePillar = PILLARS.find((p) => p.id === activePillarId) || PILLARS[0];

  return (
    <section className="w-full bg-[#08090C] py-24 border-b border-[#303744]/40 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: EASE_OUT }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
        >
          <div className="space-y-3 max-w-2xl">
            <div className="text-xs font-mono uppercase tracking-[0.22em] text-[#C7A45A] flex items-center gap-2">
              <Layers size={14} />
              <span>03. THE THREE PILLARS</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Strategy. Creativity. Transformation.
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Every meaningful transformation requires the convergence of analytical precision,
              distinctive creative identity, and disciplined systems execution.
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1.5 bg-[#171A20] border border-[#303744]/70 rounded-xl shrink-0">
            {PILLARS.map((pillar) => {
              const isSelected = pillar.id === activePillarId;
              return (
                <button
                  key={pillar.id}
                  onClick={() => setActivePillarId(pillar.id)}
                  className={`relative px-4 py-2 text-xs font-semibold tracking-wider uppercase rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected ? 'text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="atlas-pillar-tab"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 bg-[#123B73] rounded-lg border border-[#C7A45A]/30 shadow-sm"
                    />
                  )}
                  <span className="relative z-10">
                    <span className="text-[#C7A45A] mr-1.5 font-mono">{pillar.number}</span>
                    {pillar.title}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>

        <div className="bg-[#171A20] border border-[#303744]/70 rounded-xl overflow-hidden shadow-2xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePillar.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
              className="grid grid-cols-1 lg:grid-cols-12 items-stretch"
            >
              {/* Left Content */}
              <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-between space-y-8">
                <div>
                  <div className="flex items-center gap-3 text-xs font-mono text-[#C7A45A] mb-3">
                    <span>PILLAR {activePillar.number}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-400">{activePillar.tagline}</span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white mb-4 font-heading">
                    {activePillar.headline}
                  </h3>

                  <p className="text-slate-300 text-base leading-relaxed mb-8">
                    {activePillar.description}
                  </p>

                  <div className="space-y-4">
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Key Areas of Practice:
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {activePillar.services.map((svc, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 bg-[#08090C]/70 border border-[#303744]/50 hover:border-[#C7A45A]/30 rounded-lg text-xs space-y-1 transition-colors"
                        >
                          <div className="font-semibold text-white flex items-center gap-1.5">
                            <CheckCircle2 size={13} className="text-[#C7A45A] shrink-0" />
                            <span>{svc.name}</span>
                          </div>
                          <p className="text-slate-400 text-[11px] leading-relaxed line-clamp-2">
                            {svc.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-[#303744]/40 flex items-center justify-between">
                  <button
                    onClick={() => onNavigate('capabilities')}
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C7A45A] hover:text-[#d5b367] transition-colors cursor-pointer group"
                  >
                    <span>Explore All {activePillar.title} Services</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </button>

                  <span className="text-xs font-mono text-slate-400 hidden sm:inline">
                    CONFIDENTIAL PROTOCOL · V1.0
                  </span>
                </div>
              </div>

              {/* Right High-DPI Visual */}
              <div className="lg:col-span-5 relative bg-[#08090C] min-h-[340px] lg:min-h-full border-t lg:border-t-0 lg:border-l border-[#303744]/60 overflow-hidden group">
                <img
                  src={activePillar.image}
                  alt={`${activePillar.title} architectural visualization`}
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08090C] via-transparent to-transparent opacity-75" />

                <div className="absolute bottom-6 left-6 right-6">
                  <div className="bg-[#171A20]/90 backdrop-blur-md border border-[#303744] p-4 rounded-lg text-xs">
                    <div className="text-[#C7A45A] font-mono text-[10px] uppercase tracking-wider mb-1">
                      Architectural Spec
                    </div>
                    <div className="text-white font-medium">
                      {activePillar.id === 'strategy' && 'Directional light beams intersecting monolithic slate'}
                      {activePillar.id === 'creativity' && 'Dimensional folded titanium & polished brass sculpture'}
                      {activePillar.id === 'transformation' && 'Perspective golden ratio grid with kinetic glass monoliths'}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
