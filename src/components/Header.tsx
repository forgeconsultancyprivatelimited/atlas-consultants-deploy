import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PageId } from '../types';
import { AtlasLogo } from './AtlasLogo';
import { Menu, X, MessageSquare, Lock } from 'lucide-react';

interface HeaderProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  onOpenContact: () => void;
  onOpenClientLogin?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  onOpenContact,
  onOpenClientLogin,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks: { id: PageId; label: string }[] = [
    { id: 'about', label: 'About' },
    { id: 'services', label: 'Services' },
    { id: 'capabilities', label: 'Capabilities' },
    { id: 'industries', label: 'Industries' },
    { id: 'portfolio', label: 'Portfolio' },
    { id: 'pricing', label: 'Pricing' },
    { id: 'approach', label: 'Method' },
  ];

  const handleNavClick = (id: PageId) => {
    onNavigate(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#08090C]/90 backdrop-blur-xl border-b border-[#303744]/50 transition-colors">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Crest */}
        <button
          onClick={() => handleNavClick('home')}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C7A45A] rounded py-1 transition-opacity hover:opacity-90 cursor-pointer text-left shrink-0"
          aria-label="Atlas Consultants Home"
        >
          <AtlasLogo variant="horizontal" size="sm" />
        </button>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden xl:flex items-center gap-7 text-xs font-medium text-slate-300">
          {navLinks.map((link) => {
            const isActive = currentPage === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`transition-colors whitespace-nowrap shrink-0 relative py-2 hover:text-white cursor-pointer uppercase tracking-wider ${
                  isActive ? 'text-white font-semibold' : 'text-slate-400'
                }`}
              >
                {link.label}
                {isActive && (
                  <motion.span
                    layoutId="atlas-nav-indicator"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C7A45A]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="https://wa.me/919820012345?text=Hello%20Atlas%20Consultants,%20I%20would%20like%20to%20discuss%20a%20strategic%20consulting%20mandate."
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 text-xs text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/25 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            title="Connect directly on WhatsApp (+91 98200 12345)"
          >
            <MessageSquare size={13} />
            <span className="font-semibold">WhatsApp</span>
          </a>

          {onOpenClientLogin && (
            <button
              onClick={onOpenClientLogin}
              className="hidden md:flex items-center gap-1.5 px-3.5 py-2 text-xs text-slate-200 hover:text-white bg-[#171A20] hover:bg-[#303744]/70 border border-[#303744] hover:border-[#C7A45A]/50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              title="Sign in to Atlas Client Portal"
            >
              <Lock size={12} className="text-[#C7A45A]" />
              <span className="font-medium">Client Login</span>
            </button>
          )}

          <a
            href="/admin/login"
            className="hidden md:flex items-center gap-1.5 px-3.5 py-2 text-xs text-slate-200 hover:text-white bg-[#171A20] hover:bg-[#303744]/70 border border-[#303744] hover:border-[#C7A45A]/50 rounded-lg transition-colors whitespace-nowrap"
            title="Staff / Admin sign in"
          >
            <Lock size={12} className="text-[#C7A45A]" />
            <span className="font-medium">Admin Login</span>
          </a>

          <button
            onClick={onOpenContact}
            className="px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-[#08090C] bg-[#C7A45A] hover:bg-[#d5b367] transition-all rounded-lg shadow-sm hover:shadow-[#C7A45A]/15 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Let's Talk
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-2 text-slate-300 hover:text-white focus:outline-none cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="xl:hidden overflow-hidden bg-[#171A20] border-b border-[#303744]"
          >
            <div className="px-6 py-5 space-y-4">
              <div className="flex flex-col space-y-1.5">
                <button
                  onClick={() => handleNavClick('home')}
                  className={`text-left text-sm py-2 px-3 rounded transition-colors cursor-pointer ${
                    currentPage === 'home' ? 'text-white bg-[#081D3A]' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Home
                </button>
                {navLinks.map((link) => (
                  <button
                    key={link.id}
                    onClick={() => handleNavClick(link.id)}
                    className={`text-left text-sm py-2 px-3 rounded transition-colors cursor-pointer ${
                      currentPage === link.id ? 'text-white bg-[#081D3A]' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {link.label}
                  </button>
                ))}
                <button
                  onClick={() => handleNavClick('booking')}
                  className={`text-left text-sm py-2 px-3 rounded transition-colors cursor-pointer ${
                    currentPage === 'booking' ? 'text-white bg-[#081D3A]' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Book Consultation
                </button>
              </div>

              <div className="pt-4 border-t border-[#303744]/60 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <a
                    href="https://wa.me/919820012345?text=Hello%20Atlas%20Consultants,%20I%20would%20like%20to%20discuss%20a%20strategic%20consulting%20mandate."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 text-center py-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 rounded-lg font-semibold"
                  >
                    WhatsApp Desk
                  </a>

                  {onOpenClientLogin && (
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenClientLogin();
                      }}
                      className="flex-1 text-center py-2 text-xs text-slate-200 bg-[#08090C] border border-[#303744] rounded-lg font-semibold cursor-pointer"
                    >
                      Client Login
                    </button>
                  )}
                  <a
                    href="/admin/login"
                    className="flex-1 text-center py-2 text-xs text-slate-200 bg-[#08090C] border border-[#303744] rounded-lg font-semibold"
                  >
                    Admin Login
                  </a>
                </div>

                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenContact();
                  }}
                  className="w-full py-2.5 text-xs font-semibold uppercase tracking-wider text-[#08090C] bg-[#C7A45A] rounded-lg text-center cursor-pointer"
                >
                  Start Conversation
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
