import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PageId } from '../types';
import { ATLAS_METHOD } from '../data/content';
import { ArrowRight, CheckCircle2, Compass } from 'lucide-react';

interface MethodSectionProps {
  onNavigate: (page: PageId) => void;
}

export const MethodSection: React.FC<MethodSectionProps> = ({ onNavigate }) => {
  const [activeStageIndex, setActiveStageIndex] = useState<number>(0);

  const currentStage = ATLAS_METHOD[activeStageIndex];
  const progressPercent = (activeStageIndex / (ATLAS_METHOD.length - 1)) * 100;

  return (
    <section className="w-full bg-[#081D3A]/20 py-24 border-b border-[#303744]/40 relative overflow-hidden atlas-grid-bg">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl mb-16 space-y-4"
        >
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] flex items-center gap-2">
            <Compass size={14} />
            <span>06. THE ATLAS METHOD</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
            A clearer <span className="text-[#C7A45A]">way forward.</span>
          </h2>
          <p className="text-slate-300 text-base leading-relaxed">
            Meaningful transformation is neither accidental nor speculative. The Atlas Method is a 
            disciplined five-stage progression connecting diagnostic reality to sustained operational advantage.
          </p>
        </motion.div>

        {/* Visual Journey: Connected Step Track */}
        <div className="relative mb-12">
          {/* Horizontal connecting hairline behind steps on desktop with animated gold progress */}
          <div
            className="hidden md:block absolute top-7 left-12 right-12 h-[2px] bg-[#303744]/60 -z-0 overflow-hidden"
            aria-hidden="true"
          >
            <motion.div
              className="h-full bg-gradient-to-r from-[#123B73] to-[#C7A45A]"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 relative z-10">
            {ATLAS_METHOD.map((stage, idx) => {
              const isActive = idx === activeStageIndex;
              const isPast = idx < activeStageIndex;

              return (
                <button
                  key={stage.number}
                  onClick={() => setActiveStageIndex(idx)}
                  className={`relative text-left p-4 rounded-lg transition-all border cursor-pointer ${
                    isActive
                      ? 'bg-[#171A20] border-[#C7A45A] shadow-lg shadow-[#C7A45A]/10'
                      : isPast
                      ? 'bg-[#08090C]/85 border-[#303744] hover:border-slate-500'
                      : 'bg-[#08090C]/60 border-[#303744]/40 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`w-8 h-8 rounded flex items-center justify-center font-mono text-xs font-bold transition-colors ${
                        isActive
                          ? 'bg-[#C7A45A] text-[#08090C]'
                          : isPast
                          ? 'bg-[#123B73] text-white'
                          : 'bg-[#171A20] text-slate-400 border border-[#303744]'
                      }`}
                    >
                      {stage.number}
                    </span>
                    <span
                      className={`text-[10px] uppercase font-mono tracking-wider ${
                        isActive ? 'text-[#C7A45A]' : 'text-slate-400'
                      }`}
                    >
                      STAGE 0{idx + 1}
                    </span>
                  </div>

                  <div
                    className={`font-bold text-sm sm:text-base font-heading ${
                      isActive ? 'text-white' : 'text-slate-300'
                    }`}
                  >
                    {stage.name}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                    {stage.summary}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Stage Detail Panel */}
        <div className="bg-[#171A20] border border-[#303744] rounded-xl p-8 sm:p-12 shadow-2xl relative overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStage.number}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* Left Stage Summary */}
              <div className="lg:col-span-6 space-y-5">
                <div className="inline-flex items-center gap-2 text-xs font-mono text-[#C7A45A] uppercase tracking-wider">
                  <span>STAGE {currentStage.number} · {currentStage.name}</span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
                  {currentStage.summary}
                </h3>

                <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                  {currentStage.description}
                </p>

                <div className="p-4 bg-[#08090C] border border-[#303744]/60 rounded text-xs space-y-1">
                  <div className="text-[#C7A45A] font-mono text-[10px] uppercase tracking-wider font-semibold">
                    Primary Milestone Deliverable
                  </div>
                  <div className="text-white font-semibold text-sm">
                    {currentStage.deliverable}
                  </div>
                </div>
              </div>

              {/* Right Key Activities */}
              <div className="lg:col-span-6 space-y-4 lg:border-l lg:border-[#303744]/50 lg:pl-8">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Core Stage Activities & Protocols:
                </div>

                <div className="space-y-3">
                  {currentStage.keyActivities.map((act, idx) => (
                    <motion.div
                      key={act}
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.25, delay: idx * 0.05 }}
                      className="p-3.5 bg-[#08090C]/70 border border-[#303744]/40 rounded-lg flex items-start gap-3 text-xs"
                    >
                      <CheckCircle2 size={15} className="text-[#C7A45A] mt-0.5 shrink-0" />
                      <span className="text-slate-200">{act}</span>
                    </motion.div>
                  ))}
                </div>

                {/* Progress Stepper Navigation */}
                <div className="pt-4 flex items-center justify-between">
                  <button
                    disabled={activeStageIndex === 0}
                    onClick={() => setActiveStageIndex(Math.max(0, activeStageIndex - 1))}
                    className="px-3.5 py-1.5 text-xs text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    Previous Stage
                  </button>

                  <div className="text-xs font-mono text-slate-400 tabular-nums">
                    {activeStageIndex + 1} of {ATLAS_METHOD.length}
                  </div>

                  <button
                    disabled={activeStageIndex === ATLAS_METHOD.length - 1}
                    onClick={() => setActiveStageIndex(Math.min(ATLAS_METHOD.length - 1, activeStageIndex + 1))}
                    className="px-3.5 py-1.5 text-xs font-semibold text-[#C7A45A] hover:text-[#d5b367] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    Next Stage
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* View Full Methodology Link */}
        <div className="mt-12 text-center">
          <button
            onClick={() => onNavigate('approach')}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C7A45A] hover:text-[#d5b367] transition-colors cursor-pointer group"
          >
            <span>Review The Complete 5-Stage Methodology Document</span>
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </section>
  );
};
