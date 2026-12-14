import React from 'react';
import { PageId } from '../types';
import { AtlasLogo } from './AtlasLogo';
import { ArrowUpRight, Compass, ShieldCheck, Lock } from 'lucide-react';
import { WHATSAPP_URL, CONTACT_PHONE_DISPLAY, CONTACT_PHONE_TEL } from '../lib/contactInfo';

interface FooterProps {
  onNavigate: (page: PageId) => void;
  onOpenBrandGuidelines: () => void;
  onOpenContact: () => void;
  onOpenPrivacy?: () => void;
  onOpenTerms?: () => void;
  onOpenClientLogin?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenBrandGuidelines,
  onOpenContact,
  onOpenPrivacy,
  onOpenTerms,
  onOpenClientLogin,
}) => {
  const handleNav = (page: PageId) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full bg-[#08090C] border-t border-[#303744]/40 pt-16 pb-12 text-slate-400">
      <div className="max-w-7xl mx-auto px-6">
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 pb-16 border-b border-[#303744]/30">
          {/* Col 1 & 2: Brand Lockup & Purpose */}
          <div className="lg:col-span-2 space-y-6">
            <AtlasLogo variant="horizontal" size="md" />
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              A premium business consulting and creative transformation company. 
              We bring strategy, creativity and transformation together to turn complex 
              ambition into disciplined execution for Indian and international enterprises.
            </p>
            <div className="text-xs text-slate-400 flex items-center gap-2">
              <Compass size={14} className="text-[#C7A45A]" />
              <span>THE ATLAS SYSTEM · VERSION 1.0</span>
              <span aria-hidden="true">·</span>
              <span>GLOBAL PRACTICE</span>
            </div>
          </div>

          {/* Col 3: Navigation */}
          <div className="space-y-4">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-white">
              Navigation
            </div>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  onClick={() => handleNav('home')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('about')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  About Atlas
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('services')}
                  className="hover:text-white transition-colors cursor-pointer text-[#C7A45A] font-medium"
                >
                  Consulting Services
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('portfolio')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Portfolio & Case Studies
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('capabilities')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Capabilities & Pillars
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('pricing')}
                  className="hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <span>Pricing Rate Card</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-sm bg-[#081D3A] text-[#C7A45A] border border-[#303744]">
                    100 SKUs
                  </span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('booking')}
                  className="hover:text-white transition-colors cursor-pointer text-[#C7A45A]"
                >
                  Book Consultation
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Legal & Architecture */}
          <div className="space-y-4">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-white">
              Governance & Portal
            </div>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  onClick={onOpenPrivacy}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  Privacy & DPDP Compliance
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenTerms}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  Terms & Conditions of SOW
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenBrandGuidelines}
                  className="inline-flex items-center gap-1.5 text-xs text-[#C7A45A] hover:text-[#d5b367] transition-colors cursor-pointer font-medium"
                >
                  <span>Brand System & Tokens</span>
                  <ArrowUpRight size={13} />
                </button>
              </li>
              {onOpenClientLogin && (
                <li className="pt-2">
                  <button
                    onClick={onOpenClientLogin}
                    className="inline-flex items-center gap-1.5 text-xs text-white hover:text-[#C7A45A] transition-colors cursor-pointer font-medium"
                  >
                    <Lock size={12} className="text-[#C7A45A]" />
                    <span>Client Login</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Col 5: Executive Contact */}
          <div className="space-y-4">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-white">
              Client Enquiries
            </div>
            <div className="space-y-2 text-sm">
              <p className="text-slate-300">Indian & International Engagements</p>
              <p className="text-white font-mono text-xs">enquiries@atlasconsultants.com</p>
              <p className="text-slate-300 text-xs">
                <a href={`tel:${CONTACT_PHONE_TEL}`} className="hover:text-white transition-colors">{CONTACT_PHONE_DISPLAY}</a>
                <span className="text-slate-500"> (Direct / WhatsApp)</span>
              </p>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                Chat on WhatsApp
              </a>
            </div>
            <button
              onClick={onOpenContact}
              className="mt-2 w-full py-2.5 px-4 text-xs font-semibold tracking-wider uppercase bg-[#171A20] hover:bg-[#303744] text-white border border-[#303744] hover:border-[#C7A45A]/40 transition-colors rounded text-center cursor-pointer"
            >
              Start Conversation
            </button>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck size={14} className="text-[#C7A45A]" />
            <span>© {new Date().getFullYear()} Atlas Consultants. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-6">
            <button onClick={onOpenPrivacy} className="hover:text-white transition-colors">Privacy</button>
            <span aria-hidden="true">·</span>
            <button onClick={onOpenTerms} className="hover:text-white transition-colors">Terms of SOW</button>
            <span aria-hidden="true">·</span>
            <button onClick={onOpenClientLogin} className="hover:text-white transition-colors">Client Login</button>
            <span aria-hidden="true">·</span>
            <a href="/admin/login" className="hover:text-white transition-colors">Admin Login</a>
          </div>

        </div>
      </div>
    </footer>
  );
};
