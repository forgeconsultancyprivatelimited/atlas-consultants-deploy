import React, { useState, useMemo } from 'react';
import { PageId } from '../types';
import {
  PRICING_PACKAGES,
  RATE_CARD_CATEGORIES,
  RATE_CARD_ITEMS,
  OFFICIAL_PRICING_PDF_PATH
} from '../data/pricingData';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Compass,
  CreditCard,
  Download,
  FileSpreadsheet,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
  Zap
} from 'lucide-react';
import { RazorpayCheckoutModal, RazorpayVerifiedDetails } from '../components/RazorpayCheckoutModal';
import { useCrm } from '../context/CrmContext';

interface PricingViewProps {
  onNavigate: (page: PageId) => void;
  onOpenContact: (prefillNote?: string) => void;
}

export const PricingView: React.FC<PricingViewProps> = ({
  onNavigate,
  onOpenContact,
}) => {
  const { addLead, addNotification } = useCrm();
  const [selectedCategory, setSelectedCategory] = useState<string>('All Practices');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedScopeItemIds, setSelectedScopeItemIds] = useState<number[]>([]);
  const [showScopeDrawer, setShowScopeDrawer] = useState<boolean>(false);
  const [checkoutTarget, setCheckoutTarget] = useState<{
    title: string;
    subtitle: string;
    amount: number;
    receiptPrefix: string;
  } | null>(null);

  // Filter rate card items
  const filteredItems = useMemo(() => {
    return RATE_CARD_ITEMS.filter((item) => {
      const matchesCat =
        selectedCategory === 'All Practices' || item.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  // Selected items calculation
  const selectedItems = useMemo(() => {
    return RATE_CARD_ITEMS.filter((i) => selectedScopeItemIds.includes(i.id));
  }, [selectedScopeItemIds]);

  const totalScopeINR = useMemo(() => {
    return selectedItems.reduce((acc, curr) => acc + curr.rateINR, 0);
  }, [selectedItems]);

  const toggleScopeItem = (id: number) => {
    setSelectedScopeItemIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handlePackageSelect = (pkgName: string, sku: string, rate: string) => {
    onOpenContact(`Selected Engagement Package: ${pkgName} (${sku} - ${rate})`);
  };

  const handleOpenPackageCheckout = (pkgName: string, sku: string, rateINR: number, tagline: string) => {
    setCheckoutTarget({
      title: `${pkgName} Advisory Package (${sku})`,
      subtitle: `${tagline} — Standard Package Rate: ₹${rateINR.toLocaleString('en-IN')}. Select a mobilization deposit or full settlement to begin immediately.`,
      amount: rateINR,
      receiptPrefix: `ATL-${sku}`,
    });
  };

  const handleCustomScopeSubmit = () => {
    const itemList = selectedItems.map((i) => `${i.name} [${i.sku}] - ${i.rateFormatted}`).join('\n• ');
    const note = `Custom Modular Scope Request (Total: ₹${totalScopeINR.toLocaleString('en-IN')} across ${selectedItems.length} items):\n• ${itemList}`;
    onOpenContact(note);
  };

  const handleOpenCustomScopeCheckout = () => {
    if (totalScopeINR <= 0) return;
    setCheckoutTarget({
      title: `Custom Modular Scope (${selectedItems.length} Workstreams)`,
      subtitle: `Combined estimate: ₹${totalScopeINR.toLocaleString('en-IN')}. Lock in your sprint schedule with a verified online deposit.`,
      amount: totalScopeINR,
      receiptPrefix: 'ATL-SCOPE',
    });
  };

  const handlePaymentVerified = (details: RazorpayVerifiedDetails) => {
    if (!checkoutTarget) return;
    addLead({
      companyName: `${details.payerName}'s Organization`,
      contactPerson: details.payerName,
      email: details.payerEmail,
      phone: details.payerPhone,
      country: 'India',
      industry: 'Online Razorpay Retainer',
      leadSource: 'Custom Scope Request',
      interestedService: checkoutTarget.title,
      estimatedDealValue: checkoutTarget.amount,
      currency: details.currency,
      assignedSalesExecutive: 'Alistair Vance',
      status: 'Qualified',
      priority: 'High',
      notes: `Verified Razorpay online payment of ₹${details.amountPaid.toLocaleString('en-IN')}. Order ID: ${details.orderId}, Payment ID: ${details.paymentId}.`,
    });

    addNotification({
      type: 'payment',
      title: 'Online Retainer Verified (Razorpay)',
      message: `${details.payerName} paid ₹${details.amountPaid.toLocaleString('en-IN')} for ${checkoutTarget.title} (${details.paymentId}).`,
      severity: 'success',
      linkTab: 'leads',
    });
  };

  return (
    <div className="w-full bg-[#08090C] min-h-screen">
      {/* Hero Banner */}
      <section className="py-20 md:py-28 border-b border-[#303744]/40 atlas-grid-bg relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="max-w-3xl space-y-6">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] flex items-center gap-2">
              <FileSpreadsheet size={14} />
              <span>OFFICIAL PRICING SCHEDULE & RATE CARD</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-[1.08] text-balance">
              Predictable capital. <br />
              <span className="text-[#C7A45A]">Measurable outcomes.</span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 leading-relaxed">
              We operate with complete commercial transparency. Choose a unified strategic 
              engagement tier or engineer a bespoke custom mandate using our 100-service modular rate card.
            </p>

            {/* Official PDF reference and Jump to Calculator */}
            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-mono">
              <a
                href={OFFICIAL_PRICING_PDF_PATH}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#171A20] hover:bg-[#303744] text-slate-200 border border-[#303744] rounded transition-colors"
              >
                <Download size={13} className="text-[#C7A45A]" />
                <span>View Official Pricing Schedule PDF</span>
              </a>

              <a
                href="#modular-rate-card"
                className="inline-flex items-center gap-1.5 text-[#C7A45A] hover:underline py-2"
              >
                <Calculator size={13} />
                <span>Jump to 100-Item Rate Card & Calculator</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Strategic Engagement Packages */}
      <section className="py-20 border-b border-[#303744]/40" id="strategic-packages">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-14 space-y-3">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A]">
              SECTION A · STRATEGIC ENGAGEMENT PACKAGES
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Integrated advisory tiers.
            </h2>
            <p className="text-slate-300 text-sm">
              Comprehensive turnkey engagements combining diagnostic strategy, creative brand assets, 
              and systems transformation under a single fixed-fee arrangement.
            </p>
          </div>

          {/* Pricing Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {PRICING_PACKAGES.map((pkg) => {
              return (
                <div
                  key={pkg.id}
                  className={`rounded-xl flex flex-col justify-between p-6 sm:p-7 transition-all relative ${
                    pkg.isPopular
                      ? 'bg-[#171A20] border-2 border-[#C7A45A] shadow-xl shadow-[#C7A45A]/5'
                      : 'bg-[#171A20] border border-[#303744]/70 hover:border-slate-500'
                  }`}
                >
                  {pkg.isPopular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#C7A45A] text-[#08090C] text-[10px] font-bold uppercase tracking-widest px-3 py-0.5 rounded-full shadow">
                      Most Selected
                    </div>
                  )}

                  <div>
                    {/* SKU & Category */}
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
                      <span className="text-[#C7A45A] font-semibold">{pkg.sku}</span>
                      <span>{pkg.deliverablesCount}</span>
                    </div>

                    <h3 className="text-xl font-bold text-white font-heading mb-1">
                      {pkg.name}
                    </h3>

                    <div className="text-xs text-slate-400 mb-4 line-clamp-1">
                      {pkg.tagline}
                    </div>

                    {/* Price */}
                    <div className="py-4 my-2 border-y border-[#303744]/40">
                      <div className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
                        {pkg.rateFormatted}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                        Fixed Project / Retainer Fee
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed my-4 min-h-[48px]">
                      {pkg.recommendedFor}
                    </p>

                    {/* Feature list */}
                    <div className="space-y-2.5 pt-2">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 font-mono">
                        Key Inclusions:
                      </div>
                      {pkg.features.map((feat, fIdx) => (
                        <div key={fIdx} className="flex items-start gap-2 text-xs text-slate-200">
                          <CheckCircle2 size={13} className="text-[#C7A45A] mt-0.5 shrink-0" />
                          <span className="leading-snug">{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* CTA buttons */}
                  <div className="pt-6 mt-6 border-t border-[#303744]/40 space-y-2.5">
                    <button
                      onClick={() => handleOpenPackageCheckout(pkg.name, pkg.sku, pkg.rateINR, pkg.tagline)}
                      className={`w-full py-2.5 px-3 text-xs font-semibold uppercase tracking-wider rounded transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        pkg.isPopular
                          ? 'bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] font-bold shadow-md'
                          : 'bg-[#123B73] hover:bg-[#194d94] text-white'
                      }`}
                    >
                      <CreditCard size={13} />
                      <span>Pay Retainer</span>
                    </button>
                    <button
                      onClick={() => handlePackageSelect(pkg.name, pkg.sku, pkg.rateFormatted)}
                      className="w-full py-2 px-3 text-[11px] font-semibold uppercase tracking-wider rounded transition-all cursor-pointer bg-[#08090C] hover:bg-[#303744] text-slate-300 hover:text-white border border-[#303744]"
                    >
                      Inquire for {pkg.name}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Modular 100-Item Rate Card & Calculator */}
      <section className="py-20 border-b border-[#303744]/40" id="modular-rate-card">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="space-y-3 max-w-2xl">
              <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A]">
                SECTION B · MODULAR RATE CARD & SCOPE CALCULATOR
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                Itemized service rate card.
              </h2>
              <p className="text-slate-300 text-sm">
                Prefer a tailored engagement? Browse our 100 verified service items across 10 disciplines. 
                Select individual workstreams to generate an instant estimate.
              </p>
            </div>

            {/* Scope Basket Indicator Button */}
            {selectedScopeItemIds.length > 0 && (
              <div className="p-3 bg-[#171A20] border border-[#C7A45A] rounded-lg flex items-center gap-4 shrink-0 shadow-lg">
                <div>
                  <div className="text-[11px] text-slate-400 font-mono">
                    {selectedScopeItemIds.length} Workstreams Selected
                  </div>
                  <div className="text-lg font-bold text-white font-mono">
                    ₹{totalScopeINR.toLocaleString('en-IN')}
                  </div>
                </div>
                <button
                  onClick={handleCustomScopeSubmit}
                  className="px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-[#C7A45A] text-[#08090C] rounded hover:bg-[#d5b367] cursor-pointer"
                >
                  Request Briefing
                </button>
              </div>
            )}
          </div>

          {/* Search & Category Filter Toolbar */}
          <div className="space-y-4 mb-8">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search 100 services by name, SKU (e.g. FC-STR-001, FC-AI-001), or keyword..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#171A20] border border-[#303744] rounded-lg pl-10 pr-4 py-3 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#C7A45A] transition-colors"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {selectedScopeItemIds.length > 0 && (
                <button
                  onClick={() => setSelectedScopeItemIds([])}
                  className="px-3 py-3 text-xs text-rose-400 hover:text-rose-300 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Trash2 size={13} />
                  <span>Clear Selection ({selectedScopeItemIds.length})</span>
                </button>
              )}
            </div>

            {/* Category tabs */}
            <div className="flex items-center gap-1.5 p-1.5 bg-[#171A20] border border-[#303744]/60 rounded-lg overflow-x-auto">
              {RATE_CARD_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#123B73] text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Rate Card Table / Grid */}
          <div className="bg-[#171A20] border border-[#303744] rounded-xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#08090C] border-b border-[#303744] text-[10px] uppercase font-mono tracking-wider text-slate-400">
                  <tr>
                    <th className="py-3.5 px-4 w-12 text-center">ID</th>
                    <th className="py-3.5 px-4 w-28">SKU</th>
                    <th className="py-3.5 px-4">Service Offering</th>
                    <th className="py-3.5 px-4 w-36">Category</th>
                    <th className="py-3.5 px-4 w-36 text-right">Standard Rate</th>
                    <th className="py-3.5 px-4 w-36 text-center">Custom Scope</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#303744]/40">
                  {filteredItems.map((item) => {
                    const isSelected = selectedScopeItemIds.includes(item.id);
                    return (
                      <tr
                        key={item.id}
                        className={`transition-colors ${
                          isSelected ? 'bg-[#081D3A]/40' : 'hover:bg-[#08090C]/50'
                        }`}
                      >
                        <td className="py-3.5 px-4 text-center font-mono text-slate-400">
                          {item.id}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-semibold text-[#C7A45A]">
                          {item.sku}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white text-sm font-heading">
                            {item.name}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {item.summary}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-300">
                          <span className="px-2 py-0.5 rounded bg-[#08090C] border border-[#303744] text-[11px]">
                            {item.category}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-white text-sm">
                          {item.rateFormatted}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <button
                            onClick={() => toggleScopeItem(item.id)}
                            className={`px-3 py-1.5 rounded text-[11px] font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#C7A45A] text-[#08090C]'
                                : 'bg-[#08090C] hover:bg-[#303744] text-slate-200 border border-[#303744]'
                            }`}
                          >
                            {isSelected ? 'Selected' : '+ Add'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {filteredItems.length === 0 && (
              <div className="text-center py-16 text-slate-400 text-xs">
                No services found matching "{searchQuery}".
              </div>
            )}
          </div>

          {/* Sticky/Docked Scope Builder Banner when items are selected */}
          {selectedScopeItemIds.length > 0 && (
            <div className="mt-8 bg-[#081D3A]/80 border border-[#C7A45A] rounded-xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xl">
              <div>
                <div className="text-xs uppercase font-mono tracking-wider text-[#C7A45A] flex items-center gap-1.5 mb-1">
                  <Zap size={14} />
                  <span>Custom Scope Summary</span>
                </div>
                <div className="text-xl sm:text-2xl font-bold text-white font-heading">
                  Estimated Total: ₹{totalScopeINR.toLocaleString('en-IN')}
                </div>
                <div className="text-xs text-slate-300">
                  {selectedScopeItemIds.length} itemized deliverables selected across your tailored engagement.
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setSelectedScopeItemIds([])}
                  className="px-4 py-2.5 text-xs text-slate-300 hover:text-white border border-[#303744] rounded cursor-pointer"
                >
                  Reset
                </button>
                <button
                  onClick={handleCustomScopeSubmit}
                  className="px-5 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#08090C] hover:bg-[#303744] text-white border border-[#303744] rounded transition-all cursor-pointer flex items-center gap-2"
                >
                  <span>Submit Briefing</span>
                  <ArrowRight size={14} />
                </button>
                <button
                  onClick={handleOpenCustomScopeCheckout}
                  className="px-6 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] rounded transition-all cursor-pointer flex items-center gap-2 shadow-md"
                >
                  <CreditCard size={14} />
                  <span>Pay Deposit Online</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Advisory Standards & Billing Governance */}
      <section className="py-20 bg-[#081D3A]/20 border-b border-[#303744]/40">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-300">
            <div className="bg-[#171A20] border border-[#303744] p-6 rounded-lg space-y-2">
              <ShieldCheck size={20} className="text-[#C7A45A] mb-2" />
              <div className="text-white font-bold text-sm">Clear Milestone Gates</div>
              <p className="leading-relaxed text-slate-400">
                Engagements adhere to fixed stage sign-offs under The Atlas Method. No surprise billing or unbounded scope creep.
              </p>
            </div>

            <div className="bg-[#171A20] border border-[#303744] p-6 rounded-lg space-y-2">
              <Compass size={20} className="text-[#C7A45A] mb-2" />
              <div className="text-white font-bold text-sm">Partner Accountability</div>
              <p className="leading-relaxed text-slate-400">
                Every project is directed by a senior practice partner with direct ownership over commercial and technical outcomes.
              </p>
            </div>

            <div className="bg-[#171A20] border border-[#303744] p-6 rounded-lg space-y-2">
              <FileSpreadsheet size={20} className="text-[#C7A45A] mb-2" />
              <div className="text-white font-bold text-sm">Verified Deliverables</div>
              <p className="leading-relaxed text-slate-400">
                Each SKU corresponds to an audited, production-grade asset pack, source codebase, or strategic documentation manual.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Razorpay Checkout Modal */}
      {checkoutTarget && (
        <RazorpayCheckoutModal
          isOpen={Boolean(checkoutTarget)}
          onClose={() => setCheckoutTarget(null)}
          title={checkoutTarget.title}
          subtitle={checkoutTarget.subtitle}
          amount={checkoutTarget.amount}
          currency="INR"
          receiptPrefix={checkoutTarget.receiptPrefix}
          allowRetainerSplit={true}
          onPaymentVerified={handlePaymentVerified}
        />
      )}
    </div>
  );
};
