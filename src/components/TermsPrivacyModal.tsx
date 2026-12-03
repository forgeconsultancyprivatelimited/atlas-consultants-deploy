import React, { useState } from 'react';
import { ShieldCheck, FileText, Lock, Globe2, X, CheckCircle2 } from 'lucide-react';

interface TermsPrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'privacy' | 'terms';
}

export const TermsPrivacyModal: React.FC<TermsPrivacyModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'privacy',
}) => {
  const [activeTab, setActiveTab] = useState<'privacy' | 'terms'>(initialTab);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-3xl bg-[#171A20] border border-[#303744] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-6 bg-[#08090C] border-b border-[#303744] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#081D3A] border border-[#C7A45A] flex items-center justify-center text-[#C7A45A]">
              {activeTab === 'privacy' ? <Lock size={18} /> : <FileText size={18} />}
            </div>
            <div>
              <div className="text-[10px] font-mono text-[#C7A45A] uppercase tracking-wider">
                Legal & Governance Framework
              </div>
              <h2 className="text-lg font-bold text-white">
                {activeTab === 'privacy' ? 'Privacy Policy & Data Protection' : 'Terms & Conditions of Advisory Engagement'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('privacy')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                activeTab === 'privacy' ? 'bg-[#081D3A] text-[#C7A45A] border border-[#C7A45A]/30' : 'text-slate-400 hover:text-white'
              }`}
            >
              Privacy Policy
            </button>
            <button
              onClick={() => setActiveTab('terms')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                activeTab === 'terms' ? 'bg-[#081D3A] text-[#C7A45A] border border-[#C7A45A]/30' : 'text-slate-400 hover:text-white'
              }`}
            >
              Terms & Conditions
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors ml-2"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-6 overflow-y-auto text-xs text-slate-300 leading-relaxed font-sans">
          {activeTab === 'privacy' ? (
            <div className="space-y-5">
              <div className="p-4 bg-[#08090C] border border-[#303744] rounded-xl flex items-start gap-3">
                <Globe2 size={16} className="text-[#C7A45A] shrink-0 mt-0.5" />
                <p className="text-[11px] text-slate-400">
                  Atlas Consultants operates under international privacy standards, compliant with the 
                  Digital Personal Data Protection (DPDP) Act 2023 (India), the General Data Protection Regulation (GDPR, EU/UK), 
                  and the California Consumer Privacy Act (CCPA, USA).
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white mb-2">1. Information Collection & Client Briefs</h3>
                <p>
                  We collect information provided directly by prospective and active clients through consultation booking forms, 
                  discovery sessions, and Statement of Work executions. This includes corporate contact information, financial parameters, 
                  organizational challenges, and operational data strictly required to deliver consulting advisory.
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white mb-2">2. Confidentiality & Non-Disclosure (NDA)</h3>
                <p>
                  All proprietary commercial data, internal financial metrics, strategic plans, and trade secrets disclosed to Atlas Consultants 
                  are held in the strictest confidence. We execute mutual non-disclosure agreements prior to formal discovery, ensuring complete 
                  protection under governing civil and commercial laws.
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white mb-2">3. Cross-Border Data Processing & Encryption</h3>
                <p>
                  Client information transmitted between Indian headquarters and international practice partners (US, UK, UAE, Canada, Australia) 
                  is encrypted in transit (TLS 1.3) and at rest (AES-256). We never sell, lease, or monetize client data under any circumstances.
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white mb-2">4. Data Subject Rights & Retention</h3>
                <p>
                  Clients retain full rights to request complete data extraction, audit logs of access, or permanent erasure of engagement 
                  records upon final contract settlement, subject only to statutory tax retention requirements.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="p-4 bg-[#08090C] border border-[#303744] rounded-xl flex items-start gap-3">
                <ShieldCheck size={16} className="text-[#C7A45A] shrink-0 mt-0.5" />
                <p className="text-[11px] text-slate-400">
                  Engagement with Atlas Consultants is governed by individual Statements of Work (SOW), 
                  Milestone Acceptance Protocols, and standard international professional services provisions.
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white mb-2">1. Engagement Structure & Milestone Acceptance</h3>
                <p>
                  All consulting services are structured under defined milestone gates or fixed monthly advisory retainers. 
                  Deliverables submitted for client review must be acknowledged within 7 business days, after which formal approval is deemed recorded.
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white mb-2">2. Intellectual Property (IP) Rights Assignment</h3>
                <p>
                  Upon full settlement of milestone or final contract invoices, all bespoke strategies, brand design assets, software architecture blueprints, 
                  and analytical models created specifically for the client transfer entirely to the client's sole ownership. Atlas retains ownership of its 
                  pre-existing diagnostic methodologies and proprietary frameworks.
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white mb-2">3. International Invoicing, Multi-Currency & Taxes</h3>
                <p>
                  Invoices are issued in INR, USD, GBP, EUR, AED, CAD, or AUD as specified in the agreed SOW. Domestic Indian clients are subject to applicable GST (18%). 
                  Cross-border export of consulting services to international entities is billed at 0% GST under Letter of Undertaking (LUT) regulations. 
                  Clients are responsible for any local withholding taxes applicable in their home jurisdiction.
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white mb-2">4. Settlement Terms & Payment Gates</h3>
                <p>
                  Standard invoices are due within Net 15 days of issuance unless otherwise stipulated. Unpaid balances past 30 days are subject to a 1.5% monthly late settlement fee. 
                  Atlas reserves the right to pause ongoing milestone sprints if prior milestone disbursements remain unresolved.
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white mb-2">5. Governing Law & Dispute Resolution</h3>
                <p>
                  Engagements are governed by the commercial laws of India or the mutually selected international neutral jurisdiction stipulated in the master SOW. 
                  Disputes shall first be submitted to expedited senior partner mediation prior to binding arbitration.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#08090C] border-t border-[#303744] flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 size={13} className="text-[#C7A45A]" />
            <span>Effective Date: November 2026 · Version 1.0</span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#171A20] hover:bg-[#303744] text-white border border-[#303744] rounded-lg text-xs font-semibold cursor-pointer transition-colors"
          >
            Acknowledge & Close
          </button>
        </div>
      </div>
    </div>
  );
};
