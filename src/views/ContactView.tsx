import React from 'react';
import { PageId } from '../types';
import { ContactForm } from '../components/ContactForm';
import { AtlasSymbol } from '../components/AtlasLogo';
import { Clock, Compass, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { CONTACT_PHONE_DISPLAY } from '../lib/contactInfo';

interface ContactViewProps {
  onNavigate: (page: PageId) => void;
}

export const ContactView: React.FC<ContactViewProps> = ({ onNavigate }) => {
  return (
    <div className="w-full bg-[#08090C] min-h-screen">
      {/* Hero Header */}
      <section className="py-20 md:py-28 border-b border-[#303744]/40 atlas-grid-bg relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="max-w-3xl space-y-6">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] flex items-center gap-2">
              <Mail size={14} />
              <span>CONSULTATION & ENQUIRIES</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-[1.08] text-balance">
              Start a <span className="text-[#C7A45A]">conversation.</span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 leading-relaxed">
              Every meaningful transformation begins with an honest discussion about where your 
              business stands and where you need to move next.
            </p>
          </div>
        </div>
      </section>

      {/* Main Contact Grid */}
      <section className="py-20 border-b border-[#303744]/40">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Column: Form Container */}
            <div className="lg:col-span-7 bg-[#171A20] border border-[#303744] rounded-xl p-8 sm:p-12 shadow-2xl space-y-6">
              <div className="border-b border-[#303744]/40 pb-6">
                <div className="text-xs font-mono text-[#C7A45A] uppercase tracking-wider mb-1">
                  CLIENT BRIEFING FORM
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white font-heading">
                  Request an Executive Consultation
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  All submissions are reviewed directly by our managing partners.
                </p>
              </div>

              <ContactForm />
            </div>

            {/* Right Column: Office Coordinates & Advisory Standard */}
            <div className="lg:col-span-5 space-y-8">
              {/* Executive Channels */}
              <div className="bg-[#171A20] border border-[#303744] rounded-xl p-8 space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-[#303744]/40">
                  <span className="text-xs font-mono uppercase text-[#C7A45A] tracking-wider">
                    DIRECT CHANNELS
                  </span>
                  <AtlasSymbol size={28} colorScheme="dark" />
                </div>

                <div className="space-y-4 text-xs">
                  <div className="flex items-start gap-3">
                    <Mail size={16} className="text-[#C7A45A] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-slate-400">General Enquiries:</div>
                      <div className="text-white font-mono text-sm font-semibold mt-0.5">
                        enquiries@atlasconsultants.com
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone size={16} className="text-[#C7A45A] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-slate-400">Direct Advisory Line:</div>
                      <div className="text-white font-mono text-sm font-semibold mt-0.5">
                        {CONTACT_PHONE_DISPLAY}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock size={16} className="text-[#C7A45A] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-slate-400">Advisory Response Window:</div>
                      <div className="text-white text-xs mt-0.5">
                        Guaranteed partner response within 24 business hours.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Geographic Coordinates Card */}
              <div className="bg-[#171A20] border border-[#303744] rounded-xl p-8 space-y-4 text-xs text-slate-300">
                <div className="flex items-center gap-2 text-[#C7A45A] font-mono uppercase tracking-wider text-[11px]">
                  <MapPin size={14} />
                  <span>Practice Locations</span>
                </div>

                <div className="space-y-3">
                  <div className="p-3 bg-[#08090C] rounded border border-[#303744]/40 flex justify-between items-center">
                    <div>
                      <div className="text-white font-semibold">Bangalore · Headquarters</div>
                      <div className="text-[11px] text-slate-400">Carlton Towers, HAL Old Airport Rd, Kodihalli</div>
                    </div>
                    <div className="font-mono text-[10px] text-slate-400">INDIA</div>
                  </div>

                  <div className="p-3 bg-[#08090C] rounded border border-[#303744]/40 flex justify-between items-center">
                    <div>
                      <div className="text-white font-semibold">United States Advisory</div>
                      <div className="text-[11px] text-slate-400">New York · Houston · Dallas</div>
                    </div>
                    <div className="font-mono text-[10px] text-slate-400">USA</div>
                  </div>
                </div>

                <div className="pt-2 text-[11px] text-slate-400 font-mono">
                  GLOBAL PRACTICE // REMOTE IMMERSION CAPABILITIES
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
