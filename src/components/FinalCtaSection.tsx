import React from 'react';
import { motion } from 'motion/react';
import { AtlasLogo } from './AtlasLogo';
import { ArrowRight, Compass, Mail, Phone } from 'lucide-react';
import executiveHorizonImg from '../assets/images/atlas_executive_horizon_1795014769865.jpg';
import { CONTACT_PHONE_DISPLAY, CONTACT_LOCATIONS_STRIP } from '../lib/contactInfo';

interface FinalCtaSectionProps {
  onOpenContact: () => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({ onOpenContact }) => {
  return (
    <section className="w-full bg-[#08090C] py-28 border-b border-[#303744]/40 relative overflow-hidden atlas-fine-grid">
      {/* Subtle architectural horizon backdrop */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <img
          src={executiveHorizonImg}
          alt=""
          className="w-full h-full object-cover object-center opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#08090C] via-[#08090C]/75 to-[#08090C]" />
      </div>

      {/* Atmospheric glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#123B73]/25 rounded-full blur-[130px] pointer-events-none"
        aria-hidden="true"
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-5xl mx-auto px-6 relative z-10 text-center space-y-8"
      >
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.22em] text-[#C7A45A] px-3.5 py-1.5 rounded-sm bg-[#171A20]/90 border border-[#303744]">
          <Compass size={13} />
          <span>ENGAGEMENT BRIEFING</span>
        </div>

        {/* Official Full Atlas Crest */}
        <div className="flex justify-center pt-2">
          <AtlasLogo variant="emblem" size="md" />
        </div>

        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight text-balance">
          The next move <span className="text-[#C7A45A]">starts here.</span>
        </h2>

        <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Every meaningful transformation begins with a conversation. Let&apos;s explore what is 
          possible for your business with strategic rigor, creative distinction, and systems execution.
        </p>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={onOpenContact}
            className="w-full sm:w-auto px-8 py-4 text-xs font-semibold tracking-wider uppercase text-[#08090C] bg-[#C7A45A] hover:bg-[#d5b367] transition-all rounded shadow-lg hover:shadow-[#C7A45A]/20 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Start a Conversation</span>
            <ArrowRight size={15} />
          </button>
        </div>

        <div className="pt-8 border-t border-[#303744]/40 flex flex-col sm:flex-row items-center justify-center gap-8 text-xs text-slate-400 font-mono">
          <div className="flex items-center gap-2">
            <Mail size={14} className="text-[#C7A45A]" />
            <span>enquiries@atlasconsultants.com</span>
          </div>
          <span className="hidden sm:inline" aria-hidden="true">·</span>
          <div className="flex items-center gap-2">
            <Phone size={14} className="text-[#C7A45A]" />
            <span>{CONTACT_PHONE_DISPLAY}</span>
          </div>
          <span className="hidden sm:inline" aria-hidden="true">·</span>
          <span>{CONTACT_LOCATIONS_STRIP}</span>
        </div>
      </motion.div>
    </section>
  );
};
