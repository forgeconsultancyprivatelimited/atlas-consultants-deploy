import React, { useState } from 'react';
import { ContactFormData } from '../types';
import { CheckCircle2, Send, ShieldCheck } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { submitLeadToServer } from '../lib/submitLead';

interface ContactFormProps {
  onSuccessClose?: () => void;
  defaultInterest?: string;
  initialDescription?: string;
}

export const ContactForm: React.FC<ContactFormProps> = ({
  onSuccessClose,
  defaultInterest = 'Strategy',
  initialDescription = '',
}) => {
  const { addLead } = useCrm();
  const [formData, setFormData] = useState<ContactFormData>({
    fullName: '',
    businessEmail: '',
    companyName: '',
    phoneNumber: '',
    areaOfInterest: defaultInterest,
    description: initialDescription,
    timeline: 'Within 30 Days',
  });

  React.useEffect(() => {
    if (initialDescription) {
      setFormData((prev) => ({
        ...prev,
        description: initialDescription,
        areaOfInterest: initialDescription.includes('Package') ? 'Strategic Package Engagement' : prev.areaOfInterest,
      }));
    }
  }, [initialDescription]);

  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormData, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof ContactFormData, string>> = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!formData.businessEmail.trim()) {
      newErrors.businessEmail = 'Business email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.businessEmail)) {
      newErrors.businessEmail = 'Please provide a valid corporate email address';
    }

    if (!formData.companyName.trim()) {
      newErrors.companyName = 'Company name is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Please provide a brief description of your objective';
    } else if (formData.description.trim().length < 15) {
      newErrors.description = 'Please elaborate with at least 15 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      const newLead = addLead({
        companyName: formData.companyName,
        contactPerson: formData.fullName,
        email: formData.businessEmail,
        phone: formData.phoneNumber,
        country: 'India / International',
        industry: 'Corporate Advisory Inbound',
        leadSource: 'Website Contact',
        interestedService: formData.areaOfInterest,
        estimatedDealValue: formData.areaOfInterest.toLowerCase().includes('package') ? 750000 : 350000,
        currency: 'INR',
        assignedSalesExecutive: 'Alistair Vance',
        status: 'New Lead',
        priority: 'High',
        notes: `Inquiry via website form. Timeline: ${formData.timeline}. Objective: ${formData.description}`,
      });
      void submitLeadToServer({
        companyName: formData.companyName,
        contactPerson: formData.fullName,
        email: formData.businessEmail,
        phone: formData.phoneNumber,
        industry: 'Corporate Advisory Inbound',
        interestedService: formData.areaOfInterest,
        notes: `WEBSITE ENQUIRY. Timeline: ${formData.timeline}. Objective: ${formData.description}`,
      });
      setSubmittedCode(newLead.leadCode);
    }, 600);
  };

  if (submittedCode) {
    return (
      <div className="bg-[#171A20] border border-[#C7A45A]/50 rounded-xl p-8 sm:p-10 text-center space-y-6">
        <div className="w-14 h-14 rounded-full bg-[#081D3A] border border-[#C7A45A] flex items-center justify-center text-[#C7A45A] mx-auto">
          <CheckCircle2 size={30} />
        </div>

        <div className="space-y-2">
          <div className="text-xs font-mono text-[#C7A45A] uppercase tracking-wider">
            ENQUIRY RECORDED // CONFIDENTIAL
          </div>
          <h3 className="text-2xl font-bold text-white font-heading">
            Thank you, {formData.fullName}.
          </h3>
          <p className="text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
            Your inquiry has been routed to our practice partners. A senior strategist will review 
            your brief and respond within 1 business day.
          </p>
        </div>

        <div className="p-4 bg-[#08090C] border border-[#303744] rounded-lg max-w-sm mx-auto text-left space-y-2 text-xs">
          <div className="flex justify-between text-slate-400">
            <span>Dossier Reference:</span>
            <span className="font-mono text-[#C7A45A] font-semibold">{submittedCode}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Practice Area:</span>
            <span className="text-white">{formData.areaOfInterest}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Routing Address:</span>
            <span className="text-white font-mono">{formData.businessEmail}</span>
          </div>
        </div>

        <div className="pt-2 flex justify-center gap-4">
          {onSuccessClose && (
            <button
              onClick={onSuccessClose}
              className="px-6 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#171A20] hover:bg-[#303744] text-white border border-[#303744] rounded transition-colors cursor-pointer"
            >
              Close Window
            </button>
          )}
          <button
            onClick={() => {
              setSubmittedCode(null);
              setFormData({
                fullName: '',
                businessEmail: '',
                companyName: '',
                phoneNumber: '',
                areaOfInterest: defaultInterest,
                description: '',
                timeline: 'Within 30 Days',
              });
            }}
            className="px-6 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#C7A45A] text-[#08090C] hover:bg-[#d5b367] rounded transition-colors cursor-pointer"
          >
            Submit Another Brief
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {/* 2-Column: Name & Email */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
            Full Name <span className="text-[#C7A45A]">*</span>
          </label>
          <input
            type="text"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            placeholder="e.g. Alistair Vance"
            className={`w-full bg-[#08090C] border rounded-lg px-4 py-3 text-xs text-white placeholder-slate-400 focus:outline-none transition-colors ${
              errors.fullName ? 'border-rose-500' : 'border-[#303744] focus:border-[#C7A45A]'
            }`}
          />
          {errors.fullName && (
            <p className="text-[11px] text-rose-400 mt-1">{errors.fullName}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
            Business Email <span className="text-[#C7A45A]">*</span>
          </label>
          <input
            type="email"
            value={formData.businessEmail}
            onChange={(e) => setFormData({ ...formData, businessEmail: e.target.value })}
            placeholder="e.g. a.vance@enterprise.com"
            className={`w-full bg-[#08090C] border rounded-lg px-4 py-3 text-xs text-white placeholder-slate-400 focus:outline-none transition-colors ${
              errors.businessEmail ? 'border-rose-500' : 'border-[#303744] focus:border-[#C7A45A]'
            }`}
          />
          {errors.businessEmail && (
            <p className="text-[11px] text-rose-400 mt-1">{errors.businessEmail}</p>
          )}
        </div>
      </div>

      {/* 2-Column: Company Name & Phone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
            Company / Organization <span className="text-[#C7A45A]">*</span>
          </label>
          <input
            type="text"
            value={formData.companyName}
            onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
            placeholder="e.g. Vance Logistics Holdings"
            className={`w-full bg-[#08090C] border rounded-lg px-4 py-3 text-xs text-white placeholder-slate-400 focus:outline-none transition-colors ${
              errors.companyName ? 'border-rose-500' : 'border-[#303744] focus:border-[#C7A45A]'
            }`}
          />
          {errors.companyName && (
            <p className="text-[11px] text-rose-400 mt-1">{errors.companyName}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
            Direct Phone Number (Optional)
          </label>
          <input
            type="tel"
            value={formData.phoneNumber}
            onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
            placeholder="e.g. +1 (555) 019-2834"
            className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-4 py-3 text-xs text-white placeholder-slate-400 focus:outline-none transition-colors"
          />
        </div>
      </div>

      {/* 2-Column: Area of Interest & Timeline */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
            Primary Area of Interest
          </label>
          <select
            value={formData.areaOfInterest}
            onChange={(e) => setFormData({ ...formData, areaOfInterest: e.target.value })}
            className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-4 py-3 text-xs text-white focus:outline-none transition-colors"
          >
            <option value="Strategy">01. Strategy (Growth, Market Intelligence, Commercial)</option>
            <option value="Creativity">02. Creativity (Brand Identity, Digital Experiences)</option>
            <option value="Transformation">03. Transformation (AI Automation, Process Optimisation)</option>
            <option value="Strategic Package Engagement">Strategic Advisory Package (Starter, Growth, Pro, Enterprise)</option>
            <option value="Custom Modular Scope Estimate">Custom Modular Scope (From 100-Item Rate Card)</option>
            <option value="Integrated Mandate">Cross-Pillar Integrated Transformation</option>
            <option value="General Advisory">General Executive Consultation</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
            Anticipated Horizon
          </label>
          <select
            value={formData.timeline}
            onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
            className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-4 py-3 text-xs text-white focus:outline-none transition-colors"
          >
            <option value="Immediate">Immediate (Within 2 Weeks)</option>
            <option value="Within 30 Days">Within 30 Days</option>
            <option value="Next Quarter">Next Quarter</option>
            <option value="Exploratory Evaluation">Exploratory / Research</option>
          </select>
        </div>
      </div>

      {/* Requirement Description */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
          Brief Description of Requirement or Challenge <span className="text-[#C7A45A]">*</span>
        </label>
        <textarea
          rows={4}
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Outline the core business friction, objective, or transformation mandate you wish to explore..."
          className={`w-full bg-[#08090C] border rounded-lg px-4 py-3 text-xs text-white placeholder-slate-400 focus:outline-none transition-colors leading-relaxed ${
            errors.description ? 'border-rose-500' : 'border-[#303744] focus:border-[#C7A45A]'
          }`}
        />
        {errors.description && (
          <p className="text-[11px] text-rose-400 mt-1">{errors.description}</p>
        )}
      </div>

      {/* Submission row */}
      <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck size={14} className="text-[#C7A45A]" />
          <span>Strict NDA & confidentiality standards apply.</span>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full sm:w-auto px-8 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#08090C] bg-[#C7A45A] hover:bg-[#d5b367] transition-all rounded shadow-md disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
        >
          {isSubmitting ? (
            <span>Securing Transmission...</span>
          ) : (
            <>
              <span>Submit Consultation Request</span>
              <Send size={13} />
            </>
          )}
        </button>
      </div>
    </form>
  );
};
