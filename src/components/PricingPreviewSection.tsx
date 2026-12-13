import React, { useState } from 'react';
import { motion } from 'motion/react';
import { PageId } from '../types';
import { PRICING_PACKAGES } from '../data/pricingData';
import { ArrowRight, CheckCircle2, CreditCard, FileSpreadsheet } from 'lucide-react';
import { RazorpayCheckoutModal, RazorpayVerifiedDetails } from './RazorpayCheckoutModal';
import { useCrm } from '../context/CrmContext';

interface PricingPreviewSectionProps {
  onNavigate: (page: PageId) => void;
  onOpenContact: (prefillNote?: string) => void;
}

export const PricingPreviewSection: React.FC<PricingPreviewSectionProps> = ({
  onNavigate,
  onOpenContact,
}) => {
  const { addLead, addNotification } = useCrm();
  const [checkoutPkg, setCheckoutPkg] = useState<{
    name: string;
    sku: string;
    rateINR: number;
    tagline: string;
  } | null>(null);

  const handleVerified = (details: RazorpayVerifiedDetails) => {
    if (!checkoutPkg) return;
    addLead({
      companyName: `${details.payerName}'s Organization`,
      contactPerson: details.payerName,
      email: details.payerEmail,
      phone: details.payerPhone,
      country: 'India',
      industry: 'Online Razorpay Retainer',
      leadSource: 'Website Contact',
      interestedService: `${checkoutPkg.name} (${checkoutPkg.sku})`,
      estimatedDealValue: checkoutPkg.rateINR,
      currency: details.currency,
      assignedSalesExecutive: 'Alistair Vance',
      status: 'Qualified',
      priority: 'High',
      notes: `Verified Razorpay online retainer of ₹${details.amountPaid.toLocaleString('en-IN')}. Order ID: ${details.orderId}, Payment ID: ${details.paymentId}.`,
    });
    addNotification({
      type: 'payment',
      title: 'Online Retainer Verified (Razorpay)',
      message: `${details.payerName} completed verified payment of ₹${details.amountPaid.toLocaleString('en-IN')} for ${checkoutPkg.name}.`,
      severity: 'success',
      linkTab: 'leads',
    });
  };
  return (
    <section className="w-full bg-[#08090C] py-24 border-b border-[#303744]/40 relative">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
        >
          <div className="space-y-3 max-w-2xl">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] flex items-center gap-2">
              <FileSpreadsheet size={14} />
              <span>TRANSPARENT ADVISORY CAPITAL</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Predictable investment. <span className="text-[#C7A45A]">Definitive ROI.</span>
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              We eliminate traditional consulting ambiguity with structured engagement packages 
              and an open 100-service itemized rate card.
            </p>
          </div>

          <button
            onClick={() => onNavigate('pricing')}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C7A45A] hover:text-[#d5b367] transition-colors cursor-pointer shrink-0"
          >
            <span>View Complete 100-Service Rate Card</span>
            <ArrowRight size={14} />
          </button>
        </motion.div>

        {/* 3 Featured Tiers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PRICING_PACKAGES.slice(0, 3).map((pkg, idx) => (
            <motion.div
              key={pkg.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className={`rounded-xl p-7 flex flex-col justify-between transition-all hover:-translate-y-0.5 ${
                pkg.isPopular
                  ? 'bg-[#171A20] border-2 border-[#C7A45A] shadow-2xl shadow-[#C7A45A]/10 relative'
                  : 'bg-[#171A20] border border-[#303744]/60 hover:border-slate-500'
              }`}
            >
              {pkg.isPopular && (
                <div className="absolute -top-3 left-6 bg-[#C7A45A] text-[#08090C] text-[10px] font-mono font-bold uppercase tracking-widest px-3 py-0.5 rounded-sm border border-[#08090C]/20 shadow">
                  MOST SELECTED
                </div>
              )}

              <div>
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
                  <span className="text-[#C7A45A] font-semibold">{pkg.sku}</span>
                  <span>{pkg.deliverablesCount}</span>
                </div>

                <h3 className="text-2xl font-bold text-white font-heading mb-1">
                  {pkg.name}
                </h3>
                <div className="text-xs text-slate-400 mb-4">{pkg.tagline}</div>

                <div className="py-4 border-y border-[#303744]/40 my-3">
                  <div className="text-3xl font-extrabold text-white font-heading tabular-nums">
                    {pkg.rateFormatted}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                    Month 1 · Foundation Sprint · ex-GST
                  </div>
                  {pkg.monthTwoRange && (
                    <div className="text-[11px] text-[#C7A45A] font-mono mt-1.5">
                      Month 2+: {pkg.monthTwoRange} {pkg.monthTwoNote || 'per month'}
                    </div>
                  )}
                </div>

                <p className="text-xs text-slate-300 my-4 leading-relaxed">
                  {pkg.recommendedFor}
                </p>

                <div className="space-y-2 pt-2">
                  {pkg.features.slice(0, 4).map((f, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-slate-200">
                      <CheckCircle2 size={13} className="text-[#C7A45A] mt-0.5 shrink-0" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-[#303744]/40 space-y-2.5">
                <button
                  onClick={() =>
                    setCheckoutPkg({
                      name: pkg.name,
                      sku: pkg.sku,
                      rateINR: pkg.rateINR,
                      tagline: pkg.tagline,
                    })
                  }
                  className={`w-full py-2.5 text-xs font-semibold uppercase tracking-wider rounded transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    pkg.isPopular
                      ? 'bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C]'
                      : 'bg-[#123B73] hover:bg-[#194d94] text-white'
                  }`}
                >
                  <CreditCard size={13} />
                  <span>Pay Month 1 Fee Online</span>
                </button>
                <button
                  onClick={() =>
                    onOpenContact(`Selected Engagement Package: ${pkg.name} (${pkg.sku} - ${pkg.rateFormatted})`)
                  }
                  className="w-full py-2 text-[11px] font-semibold uppercase tracking-wider rounded transition-colors cursor-pointer bg-[#08090C] hover:bg-[#303744] text-slate-300 hover:text-white border border-[#303744]"
                >
                  Inquire for {pkg.name}
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom Banner linking to full rate card */}
        <div className="mt-12 p-6 bg-[#171A20] border border-[#303744] rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-300">
            <span className="text-white font-bold block mb-0.5">Need Enterprise (₹8,00,000) or Custom Corporate (₹10,00,000+)?</span>
            Or want to configure a modular custom scope across 100 individual service SKUs?
          </div>
          <button
            onClick={() => onNavigate('pricing')}
            className="px-5 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#08090C] hover:bg-[#303744] text-white border border-[#303744] hover:border-[#C7A45A] rounded whitespace-nowrap cursor-pointer transition-colors"
          >
            Explore Full Rate Card & Calculator
          </button>
        </div>
      </div>

      {checkoutPkg && (
        <RazorpayCheckoutModal
          isOpen={Boolean(checkoutPkg)}
          onClose={() => setCheckoutPkg(null)}
          title={`${checkoutPkg.name} Advisory Package (${checkoutPkg.sku})`}
          subtitle={`${checkoutPkg.tagline} — Month 1 Foundation Sprint: ₹${checkoutPkg.rateINR.toLocaleString('en-IN')} + 18% GST = ₹${Math.round(checkoutPkg.rateINR * 1.18).toLocaleString('en-IN')}.`}
          amount={Math.round(checkoutPkg.rateINR * 1.18)}
          currency="INR"
          receiptPrefix={`ATL-${checkoutPkg.sku}`}
          allowRetainerSplit={true}
          onPaymentVerified={handleVerified}
        />
      )}
    </section>
  );
};
