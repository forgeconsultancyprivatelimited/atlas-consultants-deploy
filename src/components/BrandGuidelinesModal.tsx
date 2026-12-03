import React, { useState } from 'react';
import { BRAND_INFO } from '../data/content';
import { AtlasLogo, AtlasSymbol } from './AtlasLogo';
import { Check, Copy, Download, Layers, Palette, ShieldAlert, Sparkles, Type, X } from 'lucide-react';

interface BrandGuidelinesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BrandGuidelinesModal: React.FC<BrandGuidelinesModalProps> = ({ isOpen, onClose }) => {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'palette' | 'logos' | 'typography' | 'rules'>('palette');

  if (!isOpen) return null;

  const handleCopyHex = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1800);
  };

  const forbiddenRules = [
    'Generic corporate website templates or digital agency clichés',
    'Excessive gold backgrounds or glowing gold buttons (gold is restricted to 3–5% accent only)',
    'Overused blue-purple neon gradients or cyberpunk glows',
    'Generic business meeting stock photographs or handshake imagery',
    'Random 3D floating pastel objects without purpose',
    'Excessive glassmorphism or low-opacity ghost watermark typography',
    'Fake client statistics, fabricated testimonials or unverified logo carousels',
    'Mechanical code-style headers (//, >_, snake_case) or fake system status indicators',
    'Spurious unwired controls or non-functional placeholder buttons',
  ];

  return (
    <div className="fixed inset-0 z-50 bg-[#08090C]/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-[#171A20] border border-[#303744] rounded-xl max-w-4xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-10 shadow-2xl relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-lg bg-[#08090C] border border-[#303744] text-slate-400 hover:text-white transition-colors cursor-pointer"
          aria-label="Close brand guidelines modal"
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div className="mb-6 pr-10">
          <div className="flex items-center gap-2 text-xs font-mono text-[#C7A45A] uppercase tracking-wider mb-1">
            <Layers size={14} />
            <span>THE ATLAS SYSTEM · VERSION 1.0</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Brand Identity & Design System
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Official visual language, color distribution tokens, and identity guidelines for Atlas Consultants.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 p-1 bg-[#08090C] border border-[#303744] rounded-lg mb-8 overflow-x-auto">
          <button
            onClick={() => setActiveTab('palette')}
            className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'palette'
                ? 'bg-[#123B73] text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            01. Color Palette Tokens
          </button>
          <button
            onClick={() => setActiveTab('logos')}
            className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'logos'
                ? 'bg-[#123B73] text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            02. Logo System Suite
          </button>
          <button
            onClick={() => setActiveTab('typography')}
            className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'typography'
                ? 'bg-[#123B73] text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            03. Typography Hierarchy
          </button>
          <button
            onClick={() => setActiveTab('rules')}
            className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'rules'
                ? 'bg-[#123B73] text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            04. Anti-Patterns & Rules
          </button>
        </div>

        {/* Tab Content: Palette */}
        {activeTab === 'palette' && (
          <div className="space-y-6">
            <div className="p-4 bg-[#08090C] border border-[#303744] rounded-lg text-xs space-y-1">
              <span className="text-[#C7A45A] font-semibold block uppercase font-mono">
                Mandatory Distribution Rule:
              </span>
              <p className="text-slate-300">
                60–70% dark backgrounds (#08090C, #081D3A) · 20–30% white & supporting light elements · 3–5% gold accents (#C7A45A) used selectively for fine borders, active states, and coordinates.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {BRAND_INFO.palette.map((color) => (
                <div
                  key={color.name}
                  onClick={() => handleCopyHex(color.hex)}
                  className="bg-[#08090C] border border-[#303744]/70 hover:border-[#C7A45A] rounded-lg p-4 cursor-pointer transition-all group"
                >
                  <div
                    className="h-16 w-full rounded mb-3 border border-white/10 relative flex items-end p-2"
                    style={{ backgroundColor: color.hex }}
                  >
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/60 text-white backdrop-blur-sm">
                      {color.ratio}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-white group-hover:text-[#C7A45A] transition-colors">
                        {color.name}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                        {color.hex}
                      </div>
                    </div>
                    <button
                      className="p-1.5 text-slate-400 group-hover:text-white"
                      title="Copy hex code"
                    >
                      {copiedHex === color.hex ? (
                        <Check size={14} className="text-emerald-400" />
                      ) : (
                        <Copy size={14} />
                      )}
                    </button>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-2 line-clamp-1">
                    {color.role}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab Content: Logos */}
        {activeTab === 'logos' && (
          <div className="space-y-6">
            <div className="text-xs text-slate-300">
              The Atlas logo suite reflects architectural structure, direction, navigation, and perspective.
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Variation 1: Horizontal on Dark */}
              <div className="bg-[#08090C] border border-[#303744] p-6 rounded-lg space-y-3">
                <span className="text-[10px] font-mono text-[#C7A45A] uppercase tracking-wider">
                  01 / Primary Horizontal (Dark Background)
                </span>
                <div className="h-24 flex items-center justify-center border border-[#303744]/40 rounded bg-[#08090C]">
                  <AtlasLogo variant="horizontal" size="md" colorScheme="dark" />
                </div>
                <p className="text-[11px] text-slate-400">
                  Standard mark for web navigation header, documents, and digital presentations.
                </p>
              </div>

              {/* Variation 2: Stacked on Dark */}
              <div className="bg-[#08090C] border border-[#303744] p-6 rounded-lg space-y-3">
                <span className="text-[10px] font-mono text-[#C7A45A] uppercase tracking-wider">
                  02 / Stacked Center Logo (With Tagline)
                </span>
                <div className="h-28 flex items-center justify-center border border-[#303744]/40 rounded bg-[#08090C]">
                  <AtlasLogo variant="stacked" size="md" colorScheme="dark" showTagline />
                </div>
                <p className="text-[11px] text-slate-400">
                  Used for book covers, title slides, social media avatars, and brand endorsements.
                </p>
              </div>

              {/* Variation 3: Light Surface Version */}
              <div className="bg-[#F3F5F8] border border-slate-300 p-6 rounded-lg space-y-3">
                <span className="text-[10px] font-mono text-[#123B73] uppercase tracking-wider">
                  03 / Primary Horizontal (Light / Print Contrast)
                </span>
                <div className="h-24 flex items-center justify-center border border-slate-300 rounded bg-white">
                  <AtlasLogo variant="horizontal" size="md" colorScheme="light" />
                </div>
                <p className="text-[11px] text-slate-600">
                  For formal printed briefs, legal memorandums, and light digital collateral.
                </p>
              </div>

              {/* Variation 4: Monogram Symbol Only */}
              <div className="bg-[#08090C] border border-[#303744] p-6 rounded-lg space-y-3">
                <span className="text-[10px] font-mono text-[#C7A45A] uppercase tracking-wider">
                  04 / Architectural "A" Monogram Symbol
                </span>
                <div className="h-24 flex items-center justify-center border border-[#303744]/40 rounded bg-[#08090C]">
                  <AtlasSymbol size={44} colorScheme="dark" />
                </div>
                <p className="text-[11px] text-slate-400">
                  Favicon, mobile app icons, wax seal, watermarks, and high-impact structural accents.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab Content: Typography */}
        {activeTab === 'typography' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#08090C] border border-[#303744] p-6 rounded-lg space-y-3">
                <div className="text-xs font-mono text-[#C7A45A] uppercase">
                  Primary Display & Headings Face
                </div>
                <div className="text-3xl font-extrabold text-white font-heading">
                  Manrope / Satoshi
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Used for hero headlines, major section markers, and brand statements. 
                  Weights: SemiBold (600), Bold (700), ExtraBold (800). Letter-spacing: -0.025em.
                </p>
                <div className="text-sm text-slate-200 border-t border-[#303744] pt-3 font-heading">
                  ABCDEFGHIJKLMNOPQRSTUVWXYZ<br />
                  abcdefghijklmnopqrstuvwxyz · 0123456789
                </div>
              </div>

              <div className="bg-[#08090C] border border-[#303744] p-6 rounded-lg space-y-3">
                <div className="text-xs font-mono text-[#C7A45A] uppercase">
                  Primary Body & Narrative Prose
                </div>
                <div className="text-3xl font-semibold text-white">
                  Plus Jakarta Sans / Inter
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Used for editorial body copy, capability descriptions, and form inputs. 
                  Superior legibility, balanced geometry, optical comfort on dark backgrounds.
                </p>
                <div className="text-sm text-slate-200 border-t border-[#303744] pt-3">
                  The quick brown fox jumps over the lazy dog.<br />
                  LAT 40.7128° N · CONFIDENTIAL ADVISORY
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab Content: Anti-Patterns (Section 19) */}
        {activeTab === 'rules' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono text-rose-400 uppercase tracking-wider">
              <ShieldAlert size={14} />
              <span>Section 19 · What Atlas Must Not Look Like</span>
            </div>

            <p className="text-xs text-slate-300">
              To maintain the integrity of the brand, designers and engineers must strictly avoid the following clichés:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {forbiddenRules.map((rule, idx) => (
                <div
                  key={idx}
                  className="p-3.5 bg-[#08090C] border border-rose-950/40 rounded-lg flex items-start gap-2.5 text-xs text-slate-300"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                  <span>{rule}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-[#303744] flex items-center justify-between text-xs text-slate-400 font-mono">
          <span>THE ATLAS SYSTEM · VERSION 1.0 APPROVED</span>
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-[#171A20] hover:bg-[#303744] text-white border border-[#303744] rounded transition-colors cursor-pointer"
          >
            Dismiss System Viewer
          </button>
        </div>
      </div>
    </div>
  );
};
