import React from 'react';
import { motion } from 'motion/react';
import { PageId } from '../types';
import { Compass, Eye, MoveRight } from 'lucide-react';
import navigationSculptureImg from '../assets/images/atlas_navigation_sculpture_1795014771753.jpg';

interface PerspectiveSectionProps {
  onNavigate: (page: PageId) => void;
}

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const PerspectiveSection: React.FC<PerspectiveSectionProps> = ({ onNavigate }) => {
  return (
    <section className="w-full bg-[#081D3A]/30 py-24 border-b border-[#303744]/40 relative overflow-hidden atlas-fine-grid">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Text */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="text-xs font-mono uppercase tracking-[0.22em] text-[#C7A45A] flex items-center gap-2">
              <Eye size={14} />
              <span>04. THE ATLAS PERSPECTIVE</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight text-balance">
              Think beyond <span className="text-[#C7A45A]">the obvious.</span>
            </h2>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              We believe progress begins when businesses challenge the way things have always
              been done. Our approach combines perspective, precision and imagination to uncover
              better possibilities.
            </p>

            <div className="pt-4 space-y-4 text-sm text-slate-300">
              <div className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C7A45A] mt-2 shrink-0" />
                <p>
                  <strong className="text-white">Perspective over shortsightedness:</strong> Looking beyond immediate quarterly friction to understand the fundamental tectonic shifts in your market.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C7A45A] mt-2 shrink-0" />
                <p>
                  <strong className="text-white">Precision over generic playbooks:</strong> Rejecting boilerplate frameworks in favor of empirical diagnostics tailored to your exact operational engine.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C7A45A] mt-2 shrink-0" />
                <p>
                  <strong className="text-white">Imagination over consensus:</strong> Cultivating the creative confidence to establish a distinct market position that cannot be easily copied.
                </p>
              </div>
            </div>

            <div className="pt-4">
              <button
                onClick={() => onNavigate('approach')}
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white hover:text-[#C7A45A] transition-colors cursor-pointer group"
              >
                <span>Discover The Atlas Method</span>
                <MoveRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </motion.div>

          {/* Right: High-DPI Bespoke Sculpture Graphic + Navigation Matrix */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, delay: 0.1, ease: EASE_OUT }}
            className="lg:col-span-5"
          >
            <div className="bg-[#08090C] border border-[#303744] rounded-xl overflow-hidden shadow-2xl relative">
              {/* High-DPI Bespoke Sculpture Banner */}
              <div className="relative aspect-[16/9] overflow-hidden border-b border-[#303744]/70">
                <img
                  src={navigationSculptureImg}
                  alt="Atlas architectural navigation sculpture in black anodized metal and brass"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08090C] via-[#08090C]/30 to-transparent" />
                <div className="absolute top-3 left-3 text-[9px] font-mono text-slate-300 bg-[#08090C]/75 px-2 py-1 rounded border border-[#303744]/60">
                  N 28° 27&apos; 34&quot; · E 77° 01&apos; 36&quot;
                </div>
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-[#C7A45A]" />
                    <span className="text-xs uppercase tracking-[0.2em] font-semibold text-white">
                      Navigation Matrix
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-[#C7A45A]">SYS 01.0</span>
                </div>
              </div>

              <div className="p-6 grid grid-cols-2 gap-3.5">
                {[
                  { dir: 'NORTH', title: 'Clear Direction', desc: 'Uncompromising strategic intent & target state.' },
                  { dir: 'EAST', title: 'Creative Authority', desc: 'Brand identity that cannot be overlooked.' },
                  { dir: 'SOUTH', title: 'Operational Rigor', desc: 'Automated systems & friction-free execution.' },
                  { dir: 'WEST', title: 'Compounding Value', desc: 'Sustainable enterprise equity & resilience.' },
                ].map((q) => (
                  <div
                    key={q.dir}
                    className="p-4 bg-[#171A20] rounded-lg border border-[#303744]/50 hover:border-[#C7A45A]/40 transition-colors text-left"
                  >
                    <div className="text-[#C7A45A] font-mono text-[11px] font-semibold mb-1">{q.dir}</div>
                    <div className="text-xs font-bold text-white mb-1">{q.title}</div>
                    <div className="text-[11px] text-slate-400 leading-snug">{q.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
