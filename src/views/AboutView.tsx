import React from 'react';
import { PageId } from '../types';
import { PHILOSOPHIES } from '../data/content';
import { AtlasSymbol } from '../components/AtlasLogo';
import { ArrowRight, Compass, Shield } from 'lucide-react';

interface AboutViewProps {
  onNavigate: (page: PageId) => void;
  onOpenContact: () => void;
}

export const AboutView: React.FC<AboutViewProps> = ({ onNavigate, onOpenContact }) => {
  return (
    <div className="w-full bg-[#08090C] min-h-screen">
      {/* Hero Banner */}
      <section className="py-20 md:py-28 border-b border-[#303744]/40 atlas-grid-bg relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="max-w-3xl space-y-6">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] flex items-center gap-2">
              <Compass size={14} />
              <span>ABOUT ATLAS CONSULTANTS</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-[1.08] text-balance">
              We see the <span className="text-[#C7A45A]">bigger picture.</span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 leading-relaxed">
              Businesses rarely struggle because they lack ambition. They struggle because 
              ambition needs direction, ideas need structure, and strategy needs execution.
            </p>
          </div>
        </div>
      </section>

      {/* Brand Story Section */}
      <section className="py-20 border-b border-[#303744]/40">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left Story Content */}
            <div className="lg:col-span-7 space-y-6 text-base sm:text-lg text-slate-300 leading-relaxed">
              <div className="text-xs font-mono text-[#C7A45A] uppercase tracking-wider">
                THE FOUNDING PERSPECTIVE
              </div>

              <p className="text-xl text-white font-medium">
                Atlas Consultants was built around the belief that meaningful business progress 
                requires more than isolated solutions.
              </p>

              <p className="text-2xl sm:text-3xl font-extrabold text-[#C7A45A] font-heading my-6">
                It requires perspective.
              </p>

              <p>
                Too often, organizations navigate critical growth transitions using disjointed 
                efforts: a branding refresh divorced from operational economics, or an enterprise 
                software installation disconnected from customer experience. The result is costly 
                friction, delayed value, and institutional exhaustion.
              </p>

              <p>
                We bring together strategic thinking, creativity and transformation to help businesses 
                navigate challenges, discover opportunities and move forward with clarity.
              </p>

              <div className="p-6 bg-[#171A20] border-l-2 border-[#C7A45A] rounded-r-lg space-y-2 mt-8">
                <div className="text-sm font-bold text-white font-heading">
                  Different perspectives. Clearer direction. Better possibilities.
                </div>
                <div className="text-xs text-slate-400">
                  The standard we hold ourselves to across every strategic advisory mandate.
                </div>
              </div>
            </div>

            {/* Right Card: The Atlas System Concept */}
            <div className="lg:col-span-5 bg-[#171A20] border border-[#303744] rounded-xl p-8 space-y-6">
              <div className="flex items-center justify-between pb-6 border-b border-[#303744]/40">
                <AtlasSymbol size={36} colorScheme="dark" />
                <span className="text-xs font-mono text-slate-400">ATLAS-CORE-1.0</span>
              </div>

              <h3 className="text-xl font-bold text-white font-heading">
                Why The Atlas System?
              </h3>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                An atlas represents direction, navigation, structure, perspective, and the ability 
                to comprehend an expansive landscape. 
              </p>

              <div className="space-y-3 text-xs text-slate-300">
                <div className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C7A45A] mt-1.5 shrink-0" />
                  <span><strong>Direction:</strong> Defining where capital and attention create the greatest multiplier.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C7A45A] mt-1.5 shrink-0" />
                  <span><strong>Structure:</strong> Architecting workflows and brand identities that do not falter under pressure.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C7A45A] mt-1.5 shrink-0" />
                  <span><strong>Transformation:</strong> Translating concepts into living, automated daily execution.</span>
                </div>
              </div>

              <div className="pt-4 border-t border-[#303744]/40">
                <button
                  onClick={onOpenContact}
                  className="w-full py-3 px-4 text-xs font-semibold uppercase tracking-wider text-[#08090C] bg-[#C7A45A] hover:bg-[#d5b367] transition-colors rounded text-center cursor-pointer"
                >
                  Initiate Strategic Briefing
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our 5 Philosophies */}
      <section className="py-20 border-b border-[#303744]/40 bg-[#081D3A]/10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-14 space-y-3">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A]">
              GUIDING PRINCIPLES
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Our philosophy.
            </h2>
            <p className="text-slate-300 text-sm">
              Five non-negotiable tenets that govern our thought process and execution.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {PHILOSOPHIES.map((phi) => (
              <div
                key={phi.number}
                className="bg-[#171A20] border border-[#303744]/60 p-6 rounded-lg flex flex-col justify-between hover:border-[#C7A45A]/40 transition-colors"
              >
                <div>
                  <div className="text-xl font-mono font-bold text-[#C7A45A] mb-3">
                    {phi.number}
                  </div>
                  <h3 className="text-base font-bold text-white mb-2 font-heading">
                    {phi.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {phi.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Direct Transition to Capabilities */}
      <section className="py-16 text-center">
        <div className="max-w-3xl mx-auto px-6 space-y-4">
          <h3 className="text-2xl font-bold text-white font-heading">
            Explore our specialized practice areas.
          </h3>
          <p className="text-sm text-slate-300">
            See how Strategy, Creativity, and Transformation take shape in actual client engagements.
          </p>
          <div className="pt-2">
            <button
              onClick={() => onNavigate('capabilities')}
              className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#08090C] bg-[#C7A45A] hover:bg-[#d5b367] transition-all rounded cursor-pointer"
            >
              <span>Explore Capabilities Matrix</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
