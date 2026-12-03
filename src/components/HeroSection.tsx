import React from 'react';
import { motion } from 'motion/react';
import { PageId } from '../types';
import { ArrowRight, Compass } from 'lucide-react';
import { AtlasLogo } from './AtlasLogo';
import heroMonolithImg from '../assets/images/atlas_architectural_hero_1793714077610.jpg';

interface HeroSectionProps {
  onNavigate: (page: PageId) => void;
  onOpenContact: () => void;
}

const EASE_ARCHITECTURAL: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const HeroSection: React.FC<HeroSectionProps> = ({
  onNavigate,
  onOpenContact,
}) => {
  return (
    <section className="relative w-full bg-[#08090C] border-b border-[#303744]/40 overflow-hidden pt-14 pb-24 md:py-24 atlas-grid-bg">
      {/* Atmospheric Radial Spotlight */}
      <div
        className="absolute inset-0 atlas-spotlight pointer-events-none"
        aria-hidden="true"
      />
      <motion.div
        animate={{ opacity: [0.35, 0.55, 0.35], scale: [1, 1.05, 1] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[640px] h-[640px] bg-[#081D3A]/45 rounded-full blur-[150px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Coordinate Overline */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_ARCHITECTURAL }}
          className="flex items-center gap-3 text-xs font-mono tracking-[0.22em] uppercase text-slate-400 mb-8"
        >
          <Compass size={14} className="text-[#C7A45A]" />
          <span>THE ATLAS SYSTEM</span>
          <span aria-hidden="true">·</span>
          <span className="text-slate-300">STRATEGY · CREATIVITY · TRANSFORMATION</span>
        </motion.div>

        {/* 2-Column Split: Editorial Authority & Architectural Monolith */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-8">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.08, ease: EASE_ARCHITECTURAL }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.06] text-balance"
            >
              Clarity for what <span className="text-[#C7A45A]">comes next.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.16, ease: EASE_ARCHITECTURAL }}
              className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl"
            >
              Business is constantly evolving. The right strategy determines how you move forward.
              Atlas Consultants brings strategy, creativity and transformation together to help
              businesses build stronger foundations, unlock opportunities and create meaningful progress.
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.24, ease: EASE_ARCHITECTURAL }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2"
            >
              <button
                onClick={() => onNavigate('capabilities')}
                className="px-7 py-3.5 text-xs font-semibold tracking-wider uppercase text-[#08090C] bg-[#C7A45A] hover:bg-[#d5b367] transition-all rounded-lg shadow-lg hover:shadow-[#C7A45A]/20 flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer group"
              >
                <span>Explore What We Do</span>
                <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                onClick={onOpenContact}
                className="px-7 py-3.5 text-xs font-semibold tracking-wider uppercase text-white bg-[#171A20] hover:bg-[#303744]/80 border border-[#303744] hover:border-[#C7A45A]/60 transition-all rounded-lg flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <span>Start a Conversation</span>
              </button>
            </motion.div>

            {/* 3 Core Commitments */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.34, ease: EASE_ARCHITECTURAL }}
              className="pt-8 border-t border-[#303744]/50 grid grid-cols-3 gap-6 text-xs"
            >
              <div>
                <span className="text-[#C7A45A] block font-mono text-sm mb-1 font-semibold tabular-nums">01</span>
                <span className="text-white font-semibold block">Understand Businesses</span>
                <span className="text-slate-400 text-[11px] hidden sm:block mt-0.5">Diagnosing structural reality</span>
              </div>
              <div>
                <span className="text-[#C7A45A] block font-mono text-sm mb-1 font-semibold tabular-nums">02</span>
                <span className="text-white font-semibold block">Build Strategies</span>
                <span className="text-slate-400 text-[11px] hidden sm:block mt-0.5">Engineering measurable outcomes</span>
              </div>
              <div>
                <span className="text-[#C7A45A] block font-mono text-sm mb-1 font-semibold tabular-nums">03</span>
                <span className="text-white font-semibold block">Transform Ideas</span>
                <span className="text-slate-400 text-[11px] hidden sm:block mt-0.5">Into disciplined execution</span>
              </div>
            </motion.div>
          </div>

          {/* Right Column: High-DPI Monolith + Official Brand Crest */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.14, ease: EASE_ARCHITECTURAL }}
            className="lg:col-span-5 relative"
          >
            <div className="relative rounded-xl overflow-hidden border border-[#303744]/80 bg-[#171A20] shadow-[0_24px_80px_rgba(0,0,0,0.65)] group">
              <div className="aspect-[16/11] relative overflow-hidden">
                <img
                  src={heroMonolithImg}
                  alt="Atlas System Monolith architectural visualization"
                  className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
                  loading="eager"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#08090C] via-[#08090C]/20 to-transparent opacity-85" />

                {/* Floating Official Brand Seal top-right */}
                <div className="absolute top-4 right-4 opacity-90 group-hover:opacity-100 transition-opacity">
                  <AtlasLogo variant="symbol" size="sm" />
                </div>

                {/* Spec Caption */}
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-[11px] font-mono text-slate-300 bg-[#08090C]/85 backdrop-blur-md px-3.5 py-2.5 rounded-lg border border-[#303744]/70">
                  <span className="text-[#C7A45A] font-semibold">ATLAS MONOLITH · SPEC 01</span>
                  <span className="text-slate-400">STRUCTURE & NAVIGATION</span>
                </div>
              </div>

              {/* Architectural corner hairlines */}
              <div className="absolute top-2 left-2 w-3.5 h-3.5 border-t border-l border-[#C7A45A]/60 pointer-events-none" />
              <div className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b border-r border-[#C7A45A]/60 pointer-events-none" />
            </div>

            {/* Perspective Statement Card */}
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.42, ease: EASE_ARCHITECTURAL }}
              className="hidden sm:flex items-center gap-4 absolute -bottom-7 -left-6 bg-[#171A20]/95 backdrop-blur-md border border-[#303744] p-4 rounded-xl shadow-2xl max-w-sm text-xs text-slate-300"
            >
              <AtlasLogo variant="emblem" size="sm" className="!w-16 !p-1 shrink-0" />
              <div>
                <span className="text-[#C7A45A] font-semibold block uppercase text-[10px] tracking-wider mb-1 font-mono">
                  The Atlas Perspective
                </span>
                <span className="leading-snug block text-slate-200">
                  Direction, navigation, structure, and the discipline to see the whole system.
                </span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
