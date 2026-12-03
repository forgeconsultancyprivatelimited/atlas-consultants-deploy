import React from 'react';
import { motion } from 'motion/react';
import { PageId } from '../types';
import { ArrowRight, Compass, Shield, Target, Zap } from 'lucide-react';

interface BrandIntroSectionProps {
  onNavigate: (page: PageId) => void;
}

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const BrandIntroSection: React.FC<BrandIntroSectionProps> = ({ onNavigate }) => {
  const cards = [
    {
      num: '01 · DIAGNOSIS',
      title: 'We understand businesses.',
      body: 'Before prescribing solutions, we analyze the structural realities of your organization: unit economics, customer behaviors, market dynamics, and hidden operational friction.',
      deliverable: 'Deliverable: Deep-dive diagnostic audits',
      Icon: Target,
    },
    {
      num: '02 · STRATEGY',
      title: 'We build meaningful outcomes.',
      body: 'We reject generic 100-page slide decks. We construct clear, prioritized strategic pathways that expand margins, unlock customer lifetime value, and defend market moats.',
      deliverable: 'Deliverable: Target operating models & roadmaps',
      Icon: Shield,
    },
    {
      num: '03 · TRANSFORMATION',
      title: 'We transform ideas into execution.',
      body: 'Ambition requires systems. We guide end-to-end implementation across technology, automated workflows, brand touchpoints, and frontline team enablement.',
      deliverable: 'Deliverable: Active deployment & performance feedback',
      Icon: Zap,
    },
  ];

  return (
    <section className="w-full bg-[#08090C] py-24 border-b border-[#303744]/40 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: EASE_OUT }}
          className="max-w-3xl mb-16 space-y-5"
        >
          <div className="text-xs font-mono uppercase tracking-[0.22em] text-[#C7A45A] flex items-center gap-2">
            <Compass size={14} />
            <span>02. THE BRAND FOUNDATION</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight text-balance">
            More than advice. <span className="text-[#C7A45A]">A direction forward.</span>
          </h2>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            Every business reaches a point where the next move matters. A new opportunity.
            A different direction. A challenge that demands a better approach. Atlas brings
            together strategic thinking, creative intelligence and practical execution to help
            businesses move with purpose.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {cards.map((card, idx) => {
            const Icon = card.Icon;
            return (
              <motion.div
                key={card.num}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, delay: idx * 0.1, ease: EASE_OUT }}
                whileHover={{ y: -4 }}
                className="bg-[#171A20] border border-[#303744]/60 rounded-xl p-8 relative group hover:border-[#C7A45A]/50 transition-colors shadow-xl"
              >
                <div className="w-11 h-11 rounded-lg bg-[#081D3A] border border-[#303744] group-hover:border-[#C7A45A]/40 flex items-center justify-center text-[#C7A45A] mb-6 transition-colors">
                  <Icon size={20} />
                </div>
                <div className="text-xs font-mono text-[#C7A45A] mb-2">{card.num}</div>
                <h3 className="text-xl font-bold text-white mb-3 font-heading">
                  {card.title}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed mb-6">
                  {card.body}
                </p>
                <div className="pt-4 border-t border-[#303744]/40 text-xs text-slate-400">
                  {card.deliverable}
                </div>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="mt-12 text-center md:text-left"
        >
          <button
            onClick={() => onNavigate('about')}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C7A45A] hover:text-[#d5b367] transition-colors cursor-pointer group"
          >
            <span>Learn About Our Story & Philosophy</span>
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>
      </div>
    </section>
  );
};
