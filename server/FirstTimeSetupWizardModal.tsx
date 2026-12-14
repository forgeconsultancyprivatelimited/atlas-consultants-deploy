import React, { useState } from 'react';
import { useCrm } from '../../context/CrmContext';
import { 
  Building2, 
  Coins, 
  ShieldCheck, 
  Users, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Sparkles,
  CreditCard,
  X
} from 'lucide-react';
import { CurrencyCode } from '../../types/crm';

interface FirstTimeSetupWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FirstTimeSetupWizardModal: React.FC<FirstTimeSetupWizardModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { settings, updateSettings, addAuditLog, addNotification } = useCrm();

  const [step, setStep] = useState<number>(1);
  const [formData, setFormData] = useState({
    companyName: settings.companyName,
    legalName: settings.legalName,
    city: settings.city,
    country: settings.country,
    contactEmail: settings.contactEmail,
    contactPhone: settings.contactPhone,
    defaultCurrency: settings.defaultCurrency,
    financialYear: `${settings.financialYearStart} – ${settings.financialYearEnd}`,
    invoicePrefix: settings.invoicePrefix,
    gstNumber: settings.gstNumber,
    defaultTaxRate: settings.defaultTaxRate,
    bankName: settings.bankName,
    bankAccountNumber: settings.bankAccountNumber,
    bankIfscCode: settings.bankIfscCode,
    bankSwiftBic: settings.bankSwiftBic,
    invitedExecutives: 'sarvesh@atlasconsultant.in, ojaswi@atlasconsultant.in',
  });

  if (!isOpen) return null;

  const handleComplete = () => {
    updateSettings({
      companyName: formData.companyName,
      legalName: formData.legalName,
      city: formData.city,
      country: formData.country,
      contactEmail: formData.contactEmail,
      contactPhone: formData.contactPhone,
      defaultCurrency: formData.defaultCurrency as CurrencyCode,
      invoicePrefix: formData.invoicePrefix,
      gstNumber: formData.gstNumber,
      defaultTaxRate: 18,
      bankName: formData.bankName,
      bankAccountNumber: formData.bankAccountNumber,
      bankIfscCode: formData.bankIfscCode,
      bankSwiftBic: formData.bankSwiftBic,
      isSetupWizardCompleted: true,
    });

    addAuditLog({
      actor: 'Super Admin',
      action: 'Completed Setup Wizard',
      module: 'Settings',
      details: 'First-time setup wizard finished. System initialized for live operations.',
    });

    addNotification({
      type: 'system',
      title: 'Operating System Initialized',
      message: 'Atlas Consultants Business Operating System is configured and ready for live client acquisition and invoicing.',
      severity: 'success',
      linkTab: 'dashboard',
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-[#171A20] border border-[#C7A45A]/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header Bar */}
        <div className="p-6 bg-gradient-to-r from-[#081D3A] via-[#171A20] to-[#08090C] border-b border-[#303744] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#081D3A] border border-[#C7A45A] flex items-center justify-center text-[#C7A45A]">
              <Sparkles size={20} />
            </div>
            <div>
              <div className="text-[10px] font-mono text-[#C7A45A] uppercase tracking-wider">
                First-Time Enterprise Configuration
              </div>
              <h2 className="text-lg font-bold text-white">
                Atlas Consultants Setup Wizard
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Steps Progress */}
        <div className="px-6 py-3 bg-[#08090C] border-b border-[#303744] flex items-center justify-between text-xs">
          {[
            { num: 1, label: 'Company Profile' },
            { num: 2, label: 'Currencies & Tax' },
            { num: 3, label: 'Bank & Settlement' },
            { num: 4, label: 'Team & Activation' },
          ].map((s) => (
            <div
              key={s.num}
              className={`flex items-center gap-2 ${
                step === s.num
                  ? 'text-[#C7A45A] font-semibold'
                  : step > s.num
                  ? 'text-emerald-400'
                  : 'text-slate-400'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold ${
                  step === s.num
                    ? 'bg-[#C7A45A] text-[#08090C]'
                    : step > s.num
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500'
                    : 'bg-[#171A20] border border-[#303744]'
                }`}
              >
                {step > s.num ? '✓' : s.num}
              </span>
              <span className="hidden sm:inline">{s.label}</span>
            </div>
          ))}
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-8 space-y-6 flex-1 overflow-y-auto max-h-[60vh]">
          {step === 1 && (
            <div className="space-y-4">
              <div className="text-xs text-slate-300">
                Establish corporate identity and legal jurisdiction for international and domestic advisory.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                    Operating Brand Name
                  </label>
                  <input
                    type="text"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                    Registered Legal Entity
                  </label>
                  <input
                    type="text"
                    value={formData.legalName}
                    onChange={(e) => setFormData({ ...formData, legalName: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                    Corporate Headquarters City
                  </label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                    Base Jurisdiction
                  </label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                    Executive Inbound Email
                  </label>
                  <input
                    type="email"
                    value={formData.contactEmail}
                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                    Official WhatsApp / Contact Phone
                  </label>
                  <input
                    type="text"
                    value={formData.contactPhone}
                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="text-xs text-slate-300">
                Configure primary reporting currency, invoicing sequential prefix, and statutory tax parameters.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                    Primary Reporting Currency
                  </label>
                  <select
                    value={formData.defaultCurrency}
                    onChange={(e) => setFormData({ ...formData, defaultCurrency: e.target.value as CurrencyCode })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-xs text-white"
                  >
                    <option value="INR">INR (₹) — Indian Rupee (Default Base)</option>
                    <option value="USD">USD ($) — United States Dollar</option>
                    <option value="GBP">GBP (£) — British Pound</option>
                    <option value="AED">AED — United Arab Emirates Dirham</option>
                    <option value="EUR">EUR (€) — Euro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                    Invoice Series Prefix
                  </label>
                  <input
                    type="text"
                    value={formData.invoicePrefix}
                    onChange={(e) => setFormData({ ...formData, invoicePrefix: e.target.value })}
                    placeholder="e.g. ATL-INV"
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                    GSTIN / Tax Identification
                  </label>
                  <input
                    type="text"
                    value={formData.gstNumber}
                    onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                    Standard Domestic GST Rate (%)
                  </label>
                  <input
                    type="number"
                    value={18}
                    readOnly
                    aria-readonly="true"
                    title="GST is fixed at 18%"
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-xs text-slate-400 cursor-not-allowed"
                  />
                  <p className="text-[10px] text-[#C7A45A] mt-1">GST is fixed at 18%.</p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Export of consulting services to international clients is automatically billed at 0% under LUT (Letter of Undertaking).
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="text-xs text-slate-300">
                Enter corporate banking credentials displayed on generated invoices for SWIFT and domestic NEFT/RTGS wire settlement.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                    Bank Name
                  </label>
                  <input
                    type="text"
                    value={formData.bankName}
                    onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                    Account Number
                  </label>
                  <input
                    type="text"
                    value={formData.bankAccountNumber}
                    onChange={(e) => setFormData({ ...formData, bankAccountNumber: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                    IFSC Code (Domestic RTGS/NEFT)
                  </label>
                  <input
                    type="text"
                    value={formData.bankIfscCode}
                    onChange={(e) => setFormData({ ...formData, bankIfscCode: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-xs text-white font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                    SWIFT / BIC Code (Cross-Border Wire)
                  </label>
                  <input
                    type="text"
                    value={formData.bankSwiftBic}
                    onChange={(e) => setFormData({ ...formData, bankSwiftBic: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-xs text-white font-mono uppercase"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="text-xs text-slate-300">
                Invite founding practice partners and sales executives to collaborate on client acquisition.
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                  Team Member Emails (Comma Separated)
                </label>
                <textarea
                  rows={3}
                  value={formData.invitedExecutives}
                  onChange={(e) => setFormData({ ...formData, invitedExecutives: e.target.value })}
                  className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-xs text-white font-mono"
                />
              </div>

              <div className="p-4 bg-[#08090C] border border-[#C7A45A]/40 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#C7A45A]">
                  <CheckCircle2 size={15} />
                  <span>Zero-Start Guarantee Confirmed</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Atlas Consultants is configured with clean initial balances: ₹0 revenue, 0 leads, 0 active clients. All financial performance will reflect genuine commercial activity.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-6 bg-[#08090C] border-t border-[#303744] flex items-center justify-between">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white border border-[#303744] rounded-lg flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Previous</span>
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#08090C] bg-[#C7A45A] hover:bg-[#d5b367] rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight size={14} />
            </button>
          ) : (
            <button
              onClick={handleComplete}
              className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#08090C] bg-[#C7A45A] hover:bg-[#d5b367] rounded-lg shadow-lg flex items-center gap-2 transition-colors cursor-pointer"
            >
              <CheckCircle2 size={16} />
              <span>Launch Business Operating System</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
