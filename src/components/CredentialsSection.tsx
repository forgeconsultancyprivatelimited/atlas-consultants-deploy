import React from 'react';
import { Building2, Handshake, MapPin, ShieldCheck } from 'lucide-react';

const STATS = [
  { value: '99%', label: 'Client retention' },
  { value: '100%', label: 'Client satisfaction' },
  { value: '3.8X – 10X', label: 'Growth in 3 months with our expertise*' },
  { value: '23+', label: 'Clients worldwide, and counting' },
];

const INDIA_CITIES = [
  'Bangalore', 'Kochi', 'Trivandrum', 'Chennai', 'Madurai', 'Mangalore', 'Panaji',
  'Ahmedabad', 'Noida', 'Delhi', 'Mumbai', 'Pune', 'Kolkata',
];
const USA_CITIES = ['Houston', 'Dallas', 'New York City'];

export const CredentialsSection: React.FC = () => {
  return (
    <section className="w-full bg-[#08090C] py-24 border-b border-[#303744]/40" id="credentials">
      <div className="max-w-6xl mx-auto px-6 space-y-14">
        <div className="space-y-3 text-center">
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A]">Trusted worldwide</div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Results that keep clients with us.
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STATS.map((s) => (
            <div key={s.label} className="bg-[#171A20] border border-[#303744] rounded-xl p-6 text-center space-y-2">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#C7A45A] font-heading tabular-nums">{s.value}</div>
              <div className="text-xs text-slate-300 leading-snug">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#171A20] border border-[#303744] rounded-xl p-6 flex items-start gap-4">
            <Building2 size={22} className="text-[#C7A45A] shrink-0 mt-0.5" />
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Parent organisation</div>
              <div className="text-white font-semibold">Treton Groups and Ventures Private Limited</div>
            </div>
          </div>
          <div className="bg-[#171A20] border border-[#303744] rounded-xl p-6 flex items-start gap-4">
            <Handshake size={22} className="text-[#C7A45A] shrink-0 mt-0.5" />
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">In partnership with</div>
              <div className="text-white font-semibold">Ebizon India Private Limited</div>
            </div>
          </div>
        </div>

        <div className="bg-[#171A20] border border-[#303744] rounded-xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#C7A45A]">
            <MapPin size={14} />
            <span>Where we work</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div className="md:col-span-2 space-y-2">
              <div className="text-white font-semibold">India</div>
              <div className="flex flex-wrap gap-2">
                {INDIA_CITIES.map((c) => (
                  <span key={c} className="px-2.5 py-1 text-xs text-slate-200 bg-[#08090C] border border-[#303744] rounded-full">
                    {c}
                  </span>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-white font-semibold">United States</div>
              <div className="flex flex-wrap gap-2">
                {USA_CITIES.map((c) => (
                  <span key={c} className="px-2.5 py-1 text-xs text-slate-200 bg-[#08090C] border border-[#303744] rounded-full">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <p className="flex items-start gap-2 text-[11px] text-slate-500 max-w-3xl mx-auto text-center justify-center">
          <ShieldCheck size={13} className="shrink-0 mt-0.5" />
          <span>*Growth outcomes are client-reported and depend on the starting position, scope and market. Individual results vary.</span>
        </p>
      </div>
    </section>
  );
};
