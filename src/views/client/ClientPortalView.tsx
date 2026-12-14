import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  CreditCard,
  Download,
  FileCheck,
  FileText,
  FolderKanban,
  HelpCircle,
  KeyRound,
  Layers,
  Lock,
  LogOut,
  Package,
  Plus,
  Receipt,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { AtlasSymbol } from '../../components/AtlasLogo';
import { useAuth } from '../../context/AuthContext';
import { apiFetch, ensureRazorpayScriptLoaded, navigateToPath } from '../../lib/api';
import { InvoicePdfModal, PrintableInvoiceData } from '../../components/InvoicePdfModal';
import { PaymentCheckout, ServerCheckoutInvoice } from '../../components/admin/PaymentCheckout';
import { PaymentHistoryTable } from '../../components/admin/PaymentHistoryTable';
import { CurrencyCode } from '../../types/crm';
import { razorpayMethodOptions } from '../../lib/razorpayConfig';

export type ClientTab =
  | 'dashboard'
  | 'services'
  | 'checkout'
  | 'projects'
  | 'quotations'
  | 'agreements'
  | 'invoices'
  | 'payments'
  | 'orders'
  | 'profile'
  | 'support';

interface CartItem {
  key: string;
  type: 'product' | 'service';
  id: string;
  name: string;
  code: string;
  unitPrice: number;
  discount: number;
  gstPercent: number;
  quantity: number;
  billingCycle?: string;
}

interface ClientPortalViewProps {
  initialPath: string;
}

export const ClientPortalView: React.FC<ClientPortalViewProps> = ({ initialPath }) => {
  const { user, client, loading: authLoading, isClient, isStaff, logout, refreshAuth } = useAuth();

  const pathToTab = (p: string): ClientTab => {
    if (p.startsWith('/client/services')) return 'services';
    if (p.startsWith('/client/checkout')) return 'checkout';
    return 'dashboard';
  };

  const [activeTab, setActiveTab] = useState<ClientTab>(() => pathToTab(initialPath));
  const [dashData, setDashData] = useState<any>(null);
  const [catalog, setCatalog] = useState<{ products: any[]; services: any[] }>({
    products: [],
    services: [],
  });
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);

  // Cart & Checkout state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [billingInfo, setBillingInfo] = useState({
    companyName: '',
    contactName: '',
    email: '',
    phone: '',
    gstin: '',
    address: '',
  });
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [checkoutSuccess, setCheckoutSuccess] = useState<any>(null);

  // Modals
  const [payInvoiceTarget, setPayInvoiceTarget] = useState<ServerCheckoutInvoice | null>(null);
  const [pdfInvoice, setPdfInvoice] = useState<PrintableInvoiceData | null>(null);

  // Password reset on first login / profile update
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [profileForm, setProfileForm] = useState({
    contactName: '',
    phone: '',
    gstin: '',
    billingAddress: '',
    country: '',
  });
  const [profileSaved, setProfileSaved] = useState(false);

  // Support form
  const [supportForm, setSupportForm] = useState({
    subject: '',
    category: 'General Advisory',
    priority: 'Normal',
    message: '',
  });
  const [supportSent, setSupportSent] = useState(false);

  useEffect(() => {
    setActiveTab(pathToTab(initialPath));
  }, [initialPath]);

  const switchTab = (tab: ClientTab) => {
    setActiveTab(tab);
    if (tab === 'services') navigateToPath('/client/services');
    else if (tab === 'checkout') navigateToPath('/client/checkout');
    else navigateToPath('/client/dashboard');
  };

  const loadPortalData = useCallback(async () => {
    if (!isClient) return;
    setDataLoading(true);
    setDataError(null);
    const [dRes, cRes] = await Promise.all([
      apiFetch<any>('/api/client/dashboard'),
      apiFetch<any>('/api/client/catalog'),
    ]);

    if (!dRes.ok) {
      setDataError(dRes.data?.error || 'Unable to load client portal workspace.');
    } else {
      setDashData(dRes.data);
      const cli = dRes.data?.client;
      if (cli) {
        setProfileForm({
          contactName: cli.contact_name || '',
          phone: cli.phone || '',
          gstin: cli.gstin || '',
          billingAddress: cli.billing_address || '',
          country: cli.country || 'India',
        });
        setBillingInfo((prev) => ({
          companyName: prev.companyName || cli.company_name || '',
          contactName: prev.contactName || cli.contact_name || '',
          email: prev.email || cli.email || '',
          phone: prev.phone || cli.phone || '',
          gstin: prev.gstin || cli.gstin || '',
          address: prev.address || cli.billing_address || '',
        }));
      }
    }

    if (cRes.ok) {
      setCatalog({
        products: cRes.data?.products || [],
        services: cRes.data?.services || [],
      });
    }
    setDataLoading(false);
  }, [isClient]);

  const viewedQuotesRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!authLoading && !user) {
      navigateToPath('/client/login');
      return;
    }
    if (isClient) {
      loadPortalData();
    }
  }, [authLoading, user, isClient, loadPortalData]);

  useEffect(() => {
    if (activeTab !== 'quotations' || !dashData?.quotations) return;
    const sentQuotes = (dashData.quotations as any[]).filter(
      (q) => q.status === 'SENT' && !viewedQuotesRef.current.has(q.id)
    );
    if (sentQuotes.length === 0) return;

    sentQuotes.forEach((q) => viewedQuotesRef.current.add(q.id));
    Promise.all(
      sentQuotes.map((q) =>
        apiFetch(`/api/client/quotations/${q.id}/view`, { method: 'POST' })
      )
    ).then(() => {
      loadPortalData();
    });
  }, [activeTab, dashData?.quotations, loadPortalData]);

  const currency = (client?.currency || dashData?.client?.currency || 'INR') as CurrencyCode;
  const fmt = (amt: number) => {
    if (currency === 'INR') {
      return `₹${Number(amt || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
    }
    return `${currency} ${Number(amt || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  };

  const addToCart = (item: any, type: 'product' | 'service') => {
    const key = `${type}:${item.id}`;
    setCart((prev) => {
      const existing = prev.find((c) => c.key === key);
      if (existing) {
        return prev.map((c) => (c.key === key ? { ...c, quantity: c.quantity + 1 } : c));
      }
      return [
        ...prev,
        {
          key,
          type,
          id: item.id,
          name: item.name,
          code: item.code,
          unitPrice: Number(type === 'product' ? item.price : item.base_price),
          discount: Number(item.discount || 0),
          gstPercent: Number(item.gst_percent ?? 18),
          quantity: 1,
          billingCycle: type === 'service' ? item.pricing_type || 'One-time' : undefined,
        },
      ];
    });
  };

  const cartTotals = useMemo(() => {
    let subtotal = 0;
    let itemDiscount = 0;
    let gst = 0;
    for (const c of cart) {
      const lineBase = c.unitPrice * c.quantity;
      const lineDisc = c.discount * c.quantity;
      const taxable = Math.max(0, lineBase - lineDisc);
      subtotal += lineBase;
      itemDiscount += lineDisc;
      gst += Math.round(taxable * (c.gstPercent / 100) * 100) / 100;
    }
    let couponDiscount = 0;
    if (appliedCoupon) {
      const net = Math.max(0, subtotal - itemDiscount);
      couponDiscount =
        appliedCoupon.discount_type === 'PERCENT'
          ? Math.round(net * (Number(appliedCoupon.discount_value) / 100) * 100) / 100
          : Math.min(net, Number(appliedCoupon.discount_value));
    }
    const discount = Math.round((itemDiscount + couponDiscount) * 100) / 100;
    const total = Math.max(0, Math.round((subtotal - discount + gst) * 100) / 100);
    return { subtotal, discount, gst, total };
  }, [cart, appliedCoupon]);

  const handleApplyCoupon = async () => {
    setCouponError(null);
    if (!couponCode.trim()) return;
    const res = await apiFetch<any>('/api/client/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code: couponCode.trim() }),
    });
    if (!res.ok || !res.data?.coupon) {
      setAppliedCoupon(null);
      setCouponError(res.data?.error || 'Invalid coupon code.');
      return;
    }
    setAppliedCoupon(res.data.coupon);
  };

  const handleCheckoutPayNow = async () => {
    setCheckoutError(null);
    if (cart.length === 0) {
      setCheckoutError('Please select at least one service or product.');
      return;
    }
    if (!termsAccepted) {
      setCheckoutError('Please accept the Atlas Consultants service terms before proceeding.');
      return;
    }

    setCheckoutBusy(true);
    try {
      const sdkReady = await ensureRazorpayScriptLoaded();
      if (!sdkReady || !window.Razorpay) {
        throw new Error('Unable to load Razorpay Checkout SDK.');
      }

      const checkoutRes = await apiFetch<any>('/api/client/checkout', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((c) => ({
            type: c.type,
            id: c.id,
            quantity: c.quantity,
            billingCycle: c.billingCycle,
          })),
          couponCode: appliedCoupon?.code || '',
          billingInfo,
          acceptedTerms: termsAccepted,
        }),
      });

      if (!checkoutRes.ok || !checkoutRes.data?.razorpayOrder) {
        throw new Error(checkoutRes.data?.error || 'Failed to create checkout order.');
      }

      const { order, invoice, razorpayOrder } = checkoutRes.data;

      const rzp = new window.Razorpay({
        ...razorpayMethodOptions(razorpayOrder.amount, razorpayOrder.currency),
        key: razorpayOrder.key_id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'Atlas Consultants',
        description: `Order ${order.order_number} · Invoice ${invoice.invoice_number}`,
        order_id: razorpayOrder.order_id,
        prefill: {
          name: billingInfo.contactName,
          email: billingInfo.email,
          contact: billingInfo.phone,
        },
        theme: { color: '#C7A45A' },
        modal: {
          ondismiss: () => {
            setCheckoutBusy(false);
            setCheckoutError('Razorpay checkout was closed before payment completed. Your pending invoice is saved under Invoices.');
            loadPortalData();
          },
        },
        handler: async (response) => {
          const verifyRes = await apiFetch<any>('/api/client/payments/verify', {
            method: 'POST',
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });

          setCheckoutBusy(false);
          if (!verifyRes.ok || !verifyRes.data?.verified) {
            setCheckoutError(verifyRes.data?.error || 'Signature verification failed.');
            loadPortalData();
            return;
          }

          setCheckoutSuccess({
            paymentId: response.razorpay_payment_id,
            orderId: order.order_number,
            invoiceNumber: invoice.invoice_number,
            amountPaid: invoice.total_amount,
            awaitingWebhook: Boolean(verifyRes.data?.awaitingWebhookConfirmation),
            invoiceObj: verifyRes.data?.invoice || invoice,
          });
          setCart([]);
          setAppliedCoupon(null);
          loadPortalData();
        },
      });

      rzp.on('payment.failed', (fail) => {
        setCheckoutBusy(false);
        setCheckoutError(fail?.error?.description || 'Payment failed in Razorpay.');
        loadPortalData();
      });

      rzp.open();
    } catch (err: any) {
      setCheckoutBusy(false);
      setCheckoutError(err?.message || 'Unable to process checkout.');
    }
  };

  const toPrintableInvoice = (inv: any): PrintableInvoiceData => {
    const items = JSON.parse(inv.items_json || '[]');
    return {
      invoiceNumber: inv.invoice_number,
      issueDate: inv.created_at || '',
      dueDate: inv.due_date || '',
      status: inv.status,
      clientName: inv.client_name,
      companyName: inv.company_name,
      clientEmail: inv.client_email,
      clientAddress: inv.client_address,
      gstin: inv.gstin,
      currency: inv.currency || 'INR',
      items: items.map((it: any) => ({
        description: it.description,
        quantity: Number(it.quantity || 1),
        unitPrice: Number(it.unitPrice || 0),
        discount: Number(it.discount || 0),
        gstPercent: it.gstPercent,
        gstAmount: it.gstAmount,
        amount: Number(it.amount || Number(it.quantity || 1) * Number(it.unitPrice || 0)),
      })),
      subtotal: Number(inv.subtotal || 0),
      discount: Number(inv.discount || 0),
      gstAmount: Number(inv.gst_amount || 0),
      totalAmount: Number(inv.total_amount || 0),
      paidAmount: Number(inv.paid_amount || 0),
      razorpayPaymentId: inv.razorpay_payment_id || '',
      paidAt: inv.paid_at || '',
      notes: inv.notes || '',
    };
  };

  const handleForcedPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    if (newPassword.length < 8) {
      setPwMsg('Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwMsg('Passwords do not match.');
      return;
    }
    const res = await apiFetch<any>('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ newPassword }),
    });
    if (!res.ok) {
      setPwMsg(res.data?.error || 'Could not update password.');
      return;
    }
    setNewPassword('');
    setConfirmPassword('');
    await refreshAuth();
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#08090C] text-slate-300 flex items-center justify-center text-xs font-mono">
        Verifying client authorization...
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (isStaff) {
    return (
      <div className="min-h-screen bg-[#08090C] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#171A20] border border-[#303744] rounded-xl p-8 space-y-4 text-center">
          <ShieldCheck size={32} className="text-[#C7A45A] mx-auto" />
          <h1 className="text-lg font-bold">Staff Account Signed In</h1>
          <p className="text-xs text-slate-400">
            Client portal views require a CLIENT role session scoped to a client profile.
          </p>
          <div className="flex gap-3 justify-center pt-2">
            <button
              type="button"
              onClick={() => navigateToPath('/admin/dashboard')}
              className="px-4 py-2 bg-[#C7A45A] text-[#08090C] text-xs font-bold rounded-lg cursor-pointer"
            >
              Go to Admin Dashboard
            </button>
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigateToPath('/client/login');
              }}
              className="px-4 py-2 bg-[#08090C] border border-[#303744] text-xs text-slate-300 rounded-lg cursor-pointer"
            >
              Switch to Client Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (user.mustResetPassword) {
    return (
      <div className="min-h-screen bg-[#08090C] text-[#F3F5F8] flex items-center justify-center p-6">
        <form
          onSubmit={handleForcedPasswordReset}
          className="max-w-md w-full bg-[#171A20] border border-[#303744] rounded-xl p-8 space-y-5"
        >
          <div className="flex items-center gap-3 border-b border-[#303744] pb-4">
            <KeyRound size={20} className="text-[#C7A45A]" />
            <div>
              <h1 className="text-base font-bold text-white">Set Your Permanent Password</h1>
              <p className="text-xs text-slate-400">Required on first login for account security.</p>
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1">New Password (min 8 chars)</label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3.5 py-2.5 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1">Confirm Password</label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3.5 py-2.5 text-xs text-white"
            />
          </div>

          {pwMsg && <p className="text-xs text-rose-400">{pwMsg}</p>}

          <button
            type="submit"
            className="w-full py-2.5 bg-[#C7A45A] text-[#08090C] font-bold text-xs uppercase tracking-wider rounded-lg cursor-pointer"
          >
            Update Password & Enter Portal
          </button>
        </form>
      </div>
    );
  }

  const summary = dashData?.summary || {
    activeServices: 0,
    pendingQuotes: 0,
    acceptedQuotes: 0,
    pendingInvoices: 0,
    paidInvoices: 0,
    outstandingAmount: 0,
  };
  const projects = dashData?.projects || [];
  const quotations = dashData?.quotations || [];
  const agreements = dashData?.agreements || [];
  const invoices = dashData?.invoices || [];
  const orders = dashData?.orders || [];
  const payments = dashData?.payments || [];
  const supportRequests = dashData?.supportRequests || [];

  const navItems: Array<{ id: ClientTab; label: string; icon: any; count?: number }> = [
    { id: 'dashboard', label: 'Dashboard', icon: Briefcase },
    { id: 'services', label: 'Browse Services', icon: Layers },
    { id: 'checkout', label: 'Checkout', icon: ShoppingCart, count: cart.length },
    { id: 'quotations', label: 'Quotations', icon: FileText, count: summary.pendingQuotes },
    { id: 'invoices', label: 'Invoices & Pay', icon: CreditCard, count: summary.pendingInvoices },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, count: orders.length },
    { id: 'payments', label: 'Payment History & Receipts', icon: Receipt },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'agreements', label: 'MSA / SOW Agreements', icon: FileCheck },
    { id: 'profile', label: 'Company Profile', icon: Building2 },
    { id: 'support', label: 'Support Desk', icon: HelpCircle },
  ];

  return (
    <div className="min-h-screen bg-[#08090C] text-[#F3F5F8] flex flex-col">
      {/* Top Bar */}
      <header className="h-16 bg-[#171A20] border-b border-[#303744] px-6 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <AtlasSymbol size={26} colorScheme="dark" />
          <div className="text-sm font-bold text-white font-heading whitespace-nowrap">
            ATLAS CLIENT PORTAL
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span className="hidden sm:inline text-slate-400">
            {client?.company_name || user.name}
          </span>
          <button
            type="button"
            onClick={() => switchTab('checkout')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#08090C] border border-[#303744] hover:border-[#C7A45A] rounded-lg text-slate-200 cursor-pointer whitespace-nowrap"
          >
            <ShoppingCart size={13} className="text-[#C7A45A]" />
            <span>Cart ({cart.length})</span>
          </button>
          <button
            type="button"
            onClick={async () => {
              await logout();
              navigateToPath('/client/login');
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#08090C] border border-[#303744] hover:border-rose-500/50 rounded-lg text-slate-300 hover:text-white cursor-pointer whitespace-nowrap"
          >
            <LogOut size={13} />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="w-full lg:w-64 bg-[#171A20] border-b lg:border-b-0 lg:border-r border-[#303744] p-4 space-y-1 shrink-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#123B73] text-white font-semibold'
                    : 'text-slate-300 hover:bg-[#08090C] hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon size={15} className={active ? 'text-[#C7A45A]' : 'text-slate-400'} />
                  <span className="whitespace-nowrap">{item.label}</span>
                </div>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className="font-mono text-[11px] text-[#C7A45A] tabular-nums">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          {dataError && (
            <div className="p-4 bg-rose-950/40 border border-rose-500/40 rounded-lg text-xs text-rose-300">
              {dataError}
            </div>
          )}

          {/* CLIENT DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-[#303744] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#C7A45A]">
                    {client?.client_code} · Client Workspace
                  </div>
                  <h1 className="text-2xl font-bold text-white font-heading mt-1">
                    Welcome, {client?.contact_name || user.name}
                  </h1>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {client?.company_name} · Assigned Advisor: {client?.assigned_team_member || 'Atlas Advisory Desk'}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => switchTab('services')}
                    className="px-4 py-2 bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] font-bold text-xs uppercase tracking-wider rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    Browse Services
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSupportForm((prev) => ({ ...prev, category: 'Custom Quote Request' }));
                      switchTab('support');
                    }}
                    className="px-4 py-2 bg-[#171A20] border border-[#303744] hover:border-[#C7A45A] text-white text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    Request Quote
                  </button>
                </div>
              </div>

              {/* 6 Summary KPIs */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {[
                  { label: 'Active Services', val: summary.activeServices, tab: 'orders' as ClientTab },
                  { label: 'Pending Quotes', val: summary.pendingQuotes, tab: 'quotations' as ClientTab },
                  { label: 'Accepted Quotes', val: summary.acceptedQuotes, tab: 'quotations' as ClientTab },
                  { label: 'Pending Invoices', val: summary.pendingInvoices, tab: 'invoices' as ClientTab },
                  { label: 'Paid Invoices', val: summary.paidInvoices, tab: 'invoices' as ClientTab },
                  { label: 'Outstanding', val: fmt(summary.outstandingAmount), tab: 'invoices' as ClientTab, accent: true },
                ].map((k) => (
                  <button
                    key={k.label}
                    type="button"
                    onClick={() => switchTab(k.tab)}
                    className="bg-[#171A20] border border-[#303744] hover:border-[#C7A45A]/60 rounded-xl p-4 text-left transition-colors cursor-pointer"
                  >
                    <div className="text-[11px] font-mono text-slate-400 uppercase">{k.label}</div>
                    <div className={`text-xl font-bold font-mono mt-1 tabular-nums ${k.accent ? 'text-[#C7A45A]' : 'text-white'}`}>
                      {dataLoading ? '—' : k.val}
                    </div>
                  </button>
                ))}
              </div>

              {/* Quick Actions */}
              <div className="bg-[#171A20] border border-[#303744] rounded-xl p-5 space-y-3">
                <div className="text-xs font-mono uppercase text-slate-400">Quick Actions</div>
                <div className="flex flex-wrap gap-2 text-xs">
                  {[
                    { label: 'View Services', tab: 'services' as ClientTab },
                    { label: 'Request Quote', tab: 'support' as ClientTab, isQuote: true },
                    { label: 'View Quotations', tab: 'quotations' as ClientTab },
                    { label: 'View Invoices', tab: 'invoices' as ClientTab },
                    { label: 'Pay Invoice', tab: 'invoices' as ClientTab },
                    { label: 'Payment History', tab: 'payments' as ClientTab },
                    { label: 'Download Receipt', tab: 'payments' as ClientTab },
                    { label: 'Profile', tab: 'profile' as ClientTab },
                  ].map((qa) => (
                    <button
                      key={qa.label}
                      type="button"
                      onClick={() => {
                        if (qa.isQuote) {
                          setSupportForm((prev) => ({ ...prev, category: 'Custom Quote Request' }));
                        }
                        switchTab(qa.tab);
                      }}
                      className="px-3.5 py-2 bg-[#08090C] border border-[#303744] hover:border-[#C7A45A] text-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {qa.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Recent Invoices & Recent Payments */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-[#171A20] border border-[#303744] rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#303744] pb-3">
                    <h2 className="text-sm font-bold text-white">Pending & Recent Invoices</h2>
                    <button type="button" onClick={() => switchTab('invoices')} className="text-xs text-[#C7A45A] hover:underline cursor-pointer">
                      View All
                    </button>
                  </div>
                  {invoices.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center">No invoices issued to your account yet.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {invoices.slice(0, 4).map((inv: any) => (
                        <div key={inv.id} className="p-3 bg-[#08090C] border border-[#303744] rounded-lg flex items-center justify-between text-xs">
                          <div>
                            <div className="font-mono font-bold text-[#C7A45A]">{inv.invoice_number}</div>
                            <div className="text-slate-400 text-[11px] tabular-nums">Due {inv.due_date} · {inv.status}</div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono font-bold text-white tabular-nums">{fmt(inv.total_amount)}</span>
                            {inv.status !== 'PAID' && inv.status !== 'CANCELLED' && inv.status !== 'REFUNDED' && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPayInvoiceTarget({
                                    id: inv.id,
                                    invoiceNumber: inv.invoice_number,
                                    clientId: inv.client_id,
                                    clientName: inv.company_name || inv.client_name,
                                    clientEmail: inv.client_email,
                                    totalAmount: Number(inv.total_amount),
                                    paidAmount: Number(inv.paid_amount || 0),
                                    currency: (inv.currency || 'INR') as CurrencyCode,
                                    status: inv.status,
                                  })
                                }
                                className="px-2.5 py-1 bg-[#C7A45A] text-[#08090C] font-bold text-[10px] uppercase rounded cursor-pointer"
                              >
                                PAY INVOICE
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-[#171A20] border border-[#303744] rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#303744] pb-3">
                    <h2 className="text-sm font-bold text-white">Recent Payments</h2>
                    <button type="button" onClick={() => switchTab('payments')} className="text-xs text-[#C7A45A] hover:underline cursor-pointer">
                      All Receipts
                    </button>
                  </div>
                  {payments.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center">No payments recorded yet.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {payments.slice(0, 4).map((p: any) => {
                        const matchedInvoice = invoices.find((i: any) => i.id === p.invoice_id);
                        return (
                          <div key={p.id} className="p-3 bg-[#08090C] border border-[#303744] rounded-lg flex items-center justify-between gap-3 text-xs">
                            <div>
                              <div className="font-mono text-white">{p.razorpay_payment_id || p.razorpay_order_id}</div>
                              <div className="text-slate-400 text-[11px] tabular-nums">{(p.paid_at || p.created_at).slice(0, 10)} · {p.status}</div>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="font-mono font-bold text-emerald-400 tabular-nums">{fmt(p.amount)}</div>
                              {matchedInvoice && (
                                <button
                                  type="button"
                                  onClick={() => setPdfInvoice(toPrintableInvoice(matchedInvoice))}
                                  className="px-2.5 py-1 bg-[#171A20] border border-[#303744] hover:border-[#C7A45A] text-slate-200 text-[10px] font-semibold rounded cursor-pointer whitespace-nowrap"
                                >
                                  Receipt
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* BROWSE PRODUCTS & SERVICES (/client/services) */}
          {activeTab === 'services' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#303744]">
                <div>
                  <h1 className="text-2xl font-bold text-white font-heading">Atlas Products & Services</h1>
                  <p className="text-xs text-slate-400 mt-1">
                    Select one or more advisory engagements or products to configure and settle via Razorpay checkout.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSupportForm((prev) => ({ ...prev, category: 'Custom Quote Request' }));
                      switchTab('support');
                    }}
                    className="px-4 py-2.5 bg-[#171A20] border border-[#303744] hover:border-[#C7A45A] text-white font-semibold text-xs rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    Request Custom Quote
                  </button>
                  {cart.length > 0 && (
                    <button
                      type="button"
                      onClick={() => switchTab('checkout')}
                      className="px-4 py-2.5 bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] font-bold text-xs uppercase tracking-wider rounded-lg flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <ShoppingCart size={14} />
                      <span>Proceed to Checkout ({cart.length})</span>
                    </button>
                  )}
                </div>
              </div>

              {catalog.services.length === 0 && catalog.products.length === 0 ? (
                <div className="bg-[#171A20] border border-[#303744] rounded-xl p-10 text-center text-xs text-slate-400">
                  No active services or products have been published by Atlas Consultants yet. Use Support Desk to request a custom quotation.
                </div>
              ) : (
                <>
                  {catalog.services.length > 0 && (
                    <div className="space-y-3">
                      <h2 className="text-xs font-mono uppercase tracking-wider text-[#C7A45A]">
                        Consulting & Transformation Services
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {catalog.services.map((srv) => (
                          <div key={srv.id} className="bg-[#171A20] border border-[#303744] rounded-xl p-5 flex flex-col justify-between space-y-4">
                            <div>
                              <div className="text-[11px] font-mono text-slate-400 flex justify-between">
                                <span className="text-[#C7A45A]">{srv.code}</span>
                                <span>{srv.pricing_type}</span>
                              </div>
                              <h3 className="text-base font-bold text-white mt-1">{srv.name}</h3>
                              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{srv.description}</p>
                            </div>
                            <div className="pt-3 border-t border-[#303744] space-y-3">
                              <div className="flex justify-between text-xs">
                                <span className="text-slate-400">Base + GST ({srv.gst_percent}%):</span>
                                <span className="font-mono font-bold text-white tabular-nums">{fmt(srv.final_price)}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => addToCart(srv, 'service')}
                                className="w-full py-2 bg-[#08090C] hover:bg-[#123B73] border border-[#303744] hover:border-[#C7A45A] text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Plus size={13} />
                                <span>Select Service</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {catalog.products.length > 0 && (
                    <div className="space-y-3 pt-4">
                      <h2 className="text-xs font-mono uppercase tracking-wider text-[#C7A45A]">
                        Digital Products & Assets
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {catalog.products.map((prod) => (
                          <div key={prod.id} className="bg-[#171A20] border border-[#303744] rounded-xl p-5 flex flex-col justify-between space-y-4">
                            <div>
                              {prod.image && (
                                <div className="mb-3 h-36 w-full rounded-lg overflow-hidden border border-[#303744] bg-[#08090C]">
                                  <img
                                    src={prod.image}
                                    alt={prod.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              )}
                              <div className="text-[11px] font-mono text-slate-400 flex justify-between">
                                <span className="text-[#C7A45A]">{prod.code}</span>
                                <span>{prod.category}</span>
                              </div>
                              <h3 className="text-base font-bold text-white mt-1">{prod.name}</h3>
                              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{prod.description}</p>
                            </div>
                            <div className="pt-3 border-t border-[#303744] space-y-3">
                              <div className="flex justify-between text-xs">
                                <span className="text-slate-400">Final Price (incl. {prod.gst_percent}% GST):</span>
                                <span className="font-mono font-bold text-white tabular-nums">{fmt(prod.final_price)}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => addToCart(prod, 'product')}
                                className="w-full py-2 bg-[#08090C] hover:bg-[#123B73] border border-[#303744] hover:border-[#C7A45A] text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Package size={13} />
                                <span>Select Product</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* CLIENT CHECKOUT (/client/checkout) */}
          {activeTab === 'checkout' && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-[#303744]">
                <h1 className="text-2xl font-bold text-white font-heading">Secure Client Checkout</h1>
                <p className="text-xs text-slate-400 mt-1">
                  Review your order summary, billing details, and GST breakdown before paying securely via Razorpay.
                </p>
              </div>

              {checkoutSuccess ? (
                <div className="bg-[#171A20] border border-emerald-500/40 rounded-xl p-8 max-w-xl mx-auto space-y-5">
                  <div className="flex items-center gap-3 text-emerald-400">
                    <CheckCircle2 size={24} />
                    <div>
                      <h2 className="text-lg font-bold text-white">✓ Payment Successful</h2>
                      <p className="text-xs text-slate-300">
                        {checkoutSuccess.awaitingWebhook
                          ? 'Signature verified; awaiting webhook capture confirmation to finalize order.'
                          : 'Your order and official tax invoice have been confirmed.'}
                      </p>
                    </div>
                  </div>

                  <div className="bg-[#08090C] border border-[#303744] rounded-lg p-4 space-y-2 text-xs font-mono tabular-nums">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Payment ID:</span>
                      <span className="text-white">{checkoutSuccess.paymentId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Order ID:</span>
                      <span className="text-white">{checkoutSuccess.orderId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Invoice Number:</span>
                      <span className="text-[#C7A45A]">{checkoutSuccess.invoiceNumber}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-[#303744]">
                      <span className="text-slate-400">Amount Paid:</span>
                      <span className="text-emerald-400 font-bold">{fmt(checkoutSuccess.amountPaid)}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setPdfInvoice(toPrintableInvoice(checkoutSuccess.invoiceObj))}
                      className="px-4 py-2.5 bg-[#C7A45A] text-[#08090C] font-bold text-xs uppercase rounded-lg cursor-pointer"
                    >
                      Download Invoice
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCheckoutSuccess(null);
                        switchTab('orders');
                      }}
                      className="px-4 py-2.5 bg-[#08090C] border border-[#303744] text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      View Order
                    </button>
                  </div>
                </div>
              ) : cart.length === 0 ? (
                <div className="bg-[#171A20] border border-[#303744] rounded-xl p-10 text-center space-y-3">
                  <ShoppingCart size={28} className="text-slate-500 mx-auto" />
                  <p className="text-xs text-slate-300">Your checkout selection is empty.</p>
                  <button
                    type="button"
                    onClick={() => switchTab('services')}
                    className="px-4 py-2 bg-[#C7A45A] text-[#08090C] font-bold text-xs uppercase rounded-lg cursor-pointer"
                  >
                    Browse Products & Services
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Left: Items & Billing */}
                  <div className="lg:col-span-7 space-y-6">
                    <div className="bg-[#171A20] border border-[#303744] rounded-xl p-6 space-y-4">
                      <h2 className="text-sm font-bold text-white">Selected Products & Services</h2>
                      <div className="divide-y divide-[#303744]">
                        {cart.map((c) => (
                          <div key={c.key} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                            <div className="min-w-[180px] flex-1">
                              <div className="font-semibold text-white">{c.name}</div>
                              <div className="text-[11px] text-slate-400 font-mono">
                                {c.code} · {fmt(c.unitPrice)} + {c.gstPercent}% GST
                              </div>
                            </div>

                            {c.type === 'service' && (
                              <select
                                value={c.billingCycle}
                                onChange={(e) =>
                                  setCart((prev) =>
                                    prev.map((x) => (x.key === c.key ? { ...x, billingCycle: e.target.value } : x))
                                  )
                                }
                                className="bg-[#08090C] border border-[#303744] rounded px-2 py-1 text-xs text-white"
                              >
                                {['One-time', 'Monthly', 'Quarterly', 'Half-yearly', 'Annual', 'Custom'].map((cycle) => (
                                  <option key={cycle} value={cycle}>{cycle}</option>
                                ))}
                              </select>
                            )}

                            <input
                              type="number"
                              min={1}
                              max={50}
                              value={c.quantity}
                              onChange={(e) =>
                                setCart((prev) =>
                                  prev.map((x) =>
                                    x.key === c.key ? { ...x, quantity: Math.max(1, Number(e.target.value)) } : x
                                  )
                                )
                              }
                              className="w-16 bg-[#08090C] border border-[#303744] rounded px-2 py-1 text-xs text-white font-mono text-center"
                            />

                            <button
                              type="button"
                              onClick={() => setCart((prev) => prev.filter((x) => x.key !== c.key))}
                              className="p-1.5 text-slate-400 hover:text-rose-400 cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-[#171A20] border border-[#303744] rounded-xl p-6 space-y-4 text-xs">
                      <h2 className="text-sm font-bold text-white">Billing Information</h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-slate-400 mb-1">Company Name</label>
                          <input
                            type="text"
                            value={billingInfo.companyName}
                            onChange={(e) => setBillingInfo({ ...billingInfo, companyName: e.target.value })}
                            className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1">Contact Name</label>
                          <input
                            type="text"
                            value={billingInfo.contactName}
                            onChange={(e) => setBillingInfo({ ...billingInfo, contactName: e.target.value })}
                            className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1">Billing Email</label>
                          <input
                            type="email"
                            value={billingInfo.email}
                            onChange={(e) => setBillingInfo({ ...billingInfo, email: e.target.value })}
                            className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1">GSTIN (Optional)</label>
                          <input
                            type="text"
                            value={billingInfo.gstin}
                            onChange={(e) => setBillingInfo({ ...billingInfo, gstin: e.target.value })}
                            className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">Billing Address</label>
                        <input
                          type="text"
                          value={billingInfo.address}
                          onChange={(e) => setBillingInfo({ ...billingInfo, address: e.target.value })}
                          className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right: ORDER SUMMARY */}
                  <div className="lg:col-span-5 bg-[#171A20] border border-[#303744] rounded-xl p-6 space-y-5">
                    <div className="text-xs font-mono uppercase tracking-wider text-[#C7A45A] border-b border-[#303744] pb-3">
                      ORDER SUMMARY
                    </div>

                    <div className="space-y-2 text-xs">
                      {cart.map((c) => (
                        <div key={c.key} className="flex justify-between text-slate-300">
                          <span>
                            {c.name} × {c.quantity}
                          </span>
                          <span className="font-mono tabular-nums">{fmt(c.unitPrice * c.quantity)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Approved Coupon */}
                    <div className="flex gap-2 pt-2 border-t border-[#303744]">
                      <input
                        type="text"
                        placeholder="Approved discount / coupon code"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        className="flex-1 bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-xs text-white font-mono uppercase"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        className="px-3 py-2 bg-[#08090C] border border-[#303744] hover:border-[#C7A45A] text-xs text-white rounded-lg cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                    {couponError && <p className="text-[11px] text-rose-400">{couponError}</p>}
                    {appliedCoupon && (
                      <p className="text-[11px] text-emerald-400 font-mono">
                        Coupon {appliedCoupon.code} applied.
                      </p>
                    )}

                    <div className="space-y-2 text-xs pt-3 border-t border-[#303744]">
                      <div className="flex justify-between text-slate-400">
                        <span>Subtotal</span>
                        <span className="font-mono text-white tabular-nums">{fmt(cartTotals.subtotal)}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Discount</span>
                        <span className="font-mono text-emerald-400 tabular-nums">-{fmt(cartTotals.discount)}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>GST</span>
                        <span className="font-mono text-white tabular-nums">{fmt(cartTotals.gst)}</span>
                      </div>
                      <div className="flex justify-between text-base font-bold text-white pt-3 border-t border-[#303744]">
                        <span>TOTAL</span>
                        <span className="font-mono text-[#C7A45A] tabular-nums">{fmt(cartTotals.total)}</span>
                      </div>
                    </div>

                    <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={termsAccepted}
                        onChange={(e) => setTermsAccepted(e.target.checked)}
                        className="mt-0.5"
                      />
                      <span>
                        I accept the Atlas Consultants commercial terms and Master Services Agreement conditions.
                      </span>
                    </label>

                    {checkoutError && (
                      <div className="p-3 bg-rose-950/40 border border-rose-500/40 rounded-lg text-xs text-rose-300">
                        {checkoutError}
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={checkoutBusy}
                      onClick={handleCheckoutPayNow}
                      className="w-full py-3.5 bg-[#C7A45A] hover:bg-[#d5b367] disabled:opacity-60 text-[#08090C] font-bold text-xs uppercase tracking-wider rounded-lg flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Lock size={14} />
                      <span>{checkoutBusy ? 'Initializing Razorpay...' : 'PAY SECURELY WITH RAZORPAY'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* INVOICES & PAY INVOICE */}
          {activeTab === 'invoices' && (
            <div className="bg-[#171A20] border border-[#303744] rounded-xl overflow-hidden">
              <div className="p-5 border-b border-[#303744]">
                <h1 className="text-lg font-bold text-white font-heading">Your Invoices</h1>
                <p className="text-xs text-slate-400 mt-0.5">
                  Scoped strictly to {client?.company_name}. Pay pending invoices securely via Razorpay or download tax invoices.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#08090C] border-b border-[#303744] text-[10px] font-mono uppercase text-slate-400">
                    <tr>
                      <th className="py-3 px-4">Invoice #</th>
                      <th className="py-3 px-4">Issued</th>
                      <th className="py-3 px-4">Due Date</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Total</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#303744]/40">
                    {invoices.map((inv: any) => (
                      <tr key={inv.id} className="hover:bg-[#08090C]/50">
                        <td className="py-3 px-4 font-mono font-bold text-[#C7A45A]">{inv.invoice_number}</td>
                        <td className="py-3 px-4 font-mono text-slate-300 tabular-nums">{inv.created_at.slice(0, 10)}</td>
                        <td className="py-3 px-4 font-mono text-slate-300 tabular-nums">{inv.due_date}</td>
                        <td className="py-3 px-4 font-mono text-white">{inv.status}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-white tabular-nums">{fmt(inv.total_amount)}</td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex justify-end gap-2">
                            {inv.status !== 'PAID' && inv.status !== 'CANCELLED' && inv.status !== 'REFUNDED' && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPayInvoiceTarget({
                                    id: inv.id,
                                    invoiceNumber: inv.invoice_number,
                                    clientId: inv.client_id,
                                    clientName: inv.company_name || inv.client_name,
                                    clientEmail: inv.client_email,
                                    totalAmount: Number(inv.total_amount),
                                    paidAmount: Number(inv.paid_amount || 0),
                                    currency: (inv.currency || 'INR') as CurrencyCode,
                                    status: inv.status,
                                  })
                                }
                                className="px-3 py-1.5 bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] font-bold text-[10px] uppercase rounded cursor-pointer whitespace-nowrap"
                              >
                                PAY INVOICE
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setPdfInvoice(toPrintableInvoice(inv))}
                              className="px-3 py-1.5 bg-[#08090C] border border-[#303744] hover:border-[#C7A45A] text-slate-200 text-[10px] font-semibold rounded cursor-pointer whitespace-nowrap"
                            >
                              PDF / Receipt
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {invoices.length === 0 && (
                <div className="p-8 text-center text-xs text-slate-400">No invoices issued yet.</div>
              )}
            </div>
          )}

          {/* QUOTATIONS */}
          {activeTab === 'quotations' && (
            <div className="space-y-4">
              <h1 className="text-xl font-bold text-white font-heading">Your Quotations</h1>
              {quotations.length === 0 ? (
                <div className="bg-[#171A20] border border-[#303744] rounded-xl p-8 text-center text-xs text-slate-400">
                  No quotations assigned to your account yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {quotations.map((q: any) => (
                    <div key={q.id} className="bg-[#171A20] border border-[#303744] rounded-xl p-5 space-y-4">
                      <div className="flex justify-between items-center text-xs font-mono">
                        <span className="text-[#C7A45A] font-bold">{q.quote_number}</span>
                        <span className="text-slate-300">{q.status}</span>
                      </div>
                      <div className="text-xs text-slate-300 space-y-1">
                        {JSON.parse(q.items_json || '[]').map((it: any, idx: number) => (
                          <div key={idx} className="flex justify-between">
                            <span>{it.description} × {it.quantity}</span>
                            <span className="font-mono tabular-nums">{fmt(Number(it.unitPrice) * Number(it.quantity))}</span>
                          </div>
                        ))}
                      </div>
                      <div className="pt-3 border-t border-[#303744] flex justify-between items-center text-xs">
                        <div>
                          <div className="text-slate-400">Total (incl. GST)</div>
                          <div className="font-mono font-bold text-white text-sm tabular-nums">{fmt(q.total_amount)}</div>
                        </div>
                        {['SENT', 'VIEWED'].includes(q.status) && (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                await apiFetch(`/api/client/quotations/${q.id}/respond`, {
                                  method: 'POST',
                                  body: JSON.stringify({ decision: 'ACCEPTED' }),
                                });
                                loadPortalData();
                              }}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded cursor-pointer"
                            >
                              Accept Quote
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await apiFetch(`/api/client/quotations/${q.id}/respond`, {
                                  method: 'POST',
                                  body: JSON.stringify({ decision: 'REJECTED' }),
                                });
                                loadPortalData();
                              }}
                              className="px-3 py-1.5 bg-[#08090C] border border-[#303744] text-slate-300 text-xs rounded cursor-pointer"
                            >
                              Decline
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ORDERS */}
          {activeTab === 'orders' && (
            <div className="bg-[#171A20] border border-[#303744] rounded-xl overflow-hidden">
              <div className="p-5 border-b border-[#303744]">
                <h1 className="text-lg font-bold text-white font-heading">Your Orders & Active Services</h1>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#08090C] border-b border-[#303744] text-[10px] font-mono uppercase text-slate-400">
                    <tr>
                      <th className="py-3 px-4">Order ID</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Payment</th>
                      <th className="py-3 px-4">Order Status</th>
                      <th className="py-3 px-4 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#303744]/40">
                    {orders.map((o: any) => (
                      <tr key={o.id}>
                        <td className="py-3 px-4 font-mono text-[#C7A45A] font-bold">{o.order_number}</td>
                        <td className="py-3 px-4 font-mono text-slate-300 tabular-nums">{o.created_at.slice(0, 10)}</td>
                        <td className="py-3 px-4 font-mono text-slate-200">{o.payment_status}</td>
                        <td className="py-3 px-4 font-mono text-emerald-400">{o.order_status}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-white tabular-nums">{fmt(o.total_amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {orders.length === 0 && (
                <div className="p-8 text-center text-xs text-slate-400">No orders placed yet.</div>
              )}
            </div>
          )}

          {/* PAYMENT HISTORY & RECEIPTS */}
          {activeTab === 'payments' && (
            <PaymentHistoryTable
              title="Payment History & Official Receipts"
              subtitle="Click any invoice link to view or download your official PDF receipt."
              transactions={payments.map((p: any) => {
                const inv = invoices.find((i: any) => i.id === p.invoice_id);
                return {
                  id: p.id,
                  paymentCode: p.razorpay_payment_id || p.id.slice(0, 10),
                  paymentDate: (p.paid_at || p.created_at).slice(0, 10),
                  clientName: client?.company_name || user.name,
                  invoiceId: p.invoice_id,
                  invoiceNumber: inv?.invoice_number || p.invoice_id,
                  amount: Number(p.amount),
                  currency: (p.currency || 'INR') as CurrencyCode,
                  paymentMethod: p.payment_method || 'Razorpay',
                  transactionReference: p.razorpay_payment_id || p.razorpay_order_id || '',
                  status: p.status,
                };
              })}
              onSelectInvoice={(idOrNum) => {
                const match = invoices.find((i: any) => i.id === idOrNum || i.invoice_number === idOrNum);
                if (match) setPdfInvoice(toPrintableInvoice(match));
              }}
            />
          )}

          {/* PROJECTS */}
          {activeTab === 'projects' && (
            <div className="space-y-4">
              <h1 className="text-xl font-bold text-white font-heading">Consulting Projects</h1>
              {projects.length === 0 ? (
                <div className="bg-[#171A20] border border-[#303744] rounded-xl p-8 text-center text-xs text-slate-400">
                  No active consulting projects provisioned for your account yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {projects.map((p: any) => (
                    <div key={p.id} className="bg-[#171A20] border border-[#303744] rounded-xl p-5 space-y-3 text-xs">
                      <div className="flex justify-between font-mono text-[#C7A45A]">
                        <span>{p.project_code}</span>
                        <span>{p.status}</span>
                      </div>
                      <h3 className="text-base font-bold text-white">{p.project_name}</h3>
                      <div className="text-slate-400">Project Manager: {p.project_manager}</div>
                      <div className="w-full h-2 bg-[#08090C] rounded-full overflow-hidden">
                        <div className="h-full bg-[#C7A45A]" style={{ width: `${p.progress_percentage}%` }} />
                      </div>
                      <div className="text-right font-mono text-slate-300">{p.progress_percentage}% Complete</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* AGREEMENTS (MSA / SOW) */}
          {activeTab === 'agreements' && (
            <div className="space-y-4">
              <h1 className="text-xl font-bold text-white font-heading">Agreements · MSA & SOW</h1>
              {agreements.length === 0 ? (
                <div className="bg-[#171A20] border border-[#303744] rounded-xl p-8 text-center text-xs text-slate-400">
                  No executed MSA or SOW documents uploaded yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {agreements.map((a: any) => (
                    <div key={a.id} className="bg-[#171A20] border border-[#303744] rounded-xl p-5 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-mono text-[#C7A45A]">{a.reference_code} · {a.type}</div>
                        <div className="text-sm font-bold text-white mt-0.5">{a.title}</div>
                        <div className="text-slate-400 mt-1">{a.summary}</div>
                      </div>
                      <span className="font-mono text-emerald-400">{a.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PROFILE */}
          {activeTab === 'profile' && (
            <div className="bg-[#171A20] border border-[#303744] rounded-xl p-6 max-w-2xl space-y-5">
              <h1 className="text-lg font-bold text-white font-heading border-b border-[#303744] pb-3">
                Company & Billing Profile
              </h1>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await apiFetch('/api/client/profile', {
                    method: 'PATCH',
                    body: JSON.stringify(profileForm),
                  });
                  if (res.ok) {
                    setProfileSaved(true);
                    setTimeout(() => setProfileSaved(false), 3000);
                    loadPortalData();
                  }
                }}
                className="space-y-4 text-xs"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 mb-1">Contact Name</label>
                    <input
                      type="text"
                      value={profileForm.contactName}
                      onChange={(e) => setProfileForm({ ...profileForm, contactName: e.target.value })}
                      className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Phone</label>
                    <input
                      type="text"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">GSTIN</label>
                    <input
                      type="text"
                      value={profileForm.gstin}
                      onChange={(e) => setProfileForm({ ...profileForm, gstin: e.target.value })}
                      className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Country</label>
                    <input
                      type="text"
                      value={profileForm.country}
                      onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })}
                      className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Billing Address</label>
                  <input
                    type="text"
                    value={profileForm.billingAddress}
                    onChange={(e) => setProfileForm({ ...profileForm, billingAddress: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#C7A45A] text-[#08090C] font-bold uppercase rounded-lg cursor-pointer"
                  >
                    Save Profile
                  </button>
                  {profileSaved && <span className="text-emerald-400">Profile updated.</span>}
                </div>
              </form>
            </div>
          )}

          {/* SUPPORT / REQUEST SECTION */}
          {activeTab === 'support' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await apiFetch('/api/client/support', {
                    method: 'POST',
                    body: JSON.stringify(supportForm),
                  });
                  if (res.ok) {
                    setSupportForm({ subject: '', category: 'General Advisory', priority: 'Normal', message: '' });
                    setSupportSent(true);
                    setTimeout(() => setSupportSent(false), 3000);
                    loadPortalData();
                  }
                }}
                className="lg:col-span-5 bg-[#171A20] border border-[#303744] rounded-xl p-6 space-y-4 text-xs"
              >
                <h2 className="text-base font-bold text-white">Submit Request / Custom Quote</h2>
                <div>
                  <label className="block text-slate-400 mb-1">Subject *</label>
                  <input
                    type="text"
                    required
                    value={supportForm.subject}
                    onChange={(e) => setSupportForm({ ...supportForm, subject: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Category</label>
                    <select
                      value={supportForm.category}
                      onChange={(e) => setSupportForm({ ...supportForm, category: e.target.value })}
                      className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                    >
                      <option>General Advisory</option>
                      <option>Custom Quote Request</option>
                      <option>Billing & GST</option>
                      <option>Technical Support</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Priority</label>
                    <select
                      value={supportForm.priority}
                      onChange={(e) => setSupportForm({ ...supportForm, priority: e.target.value })}
                      className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                    >
                      <option>Normal</option>
                      <option>High</option>
                      <option>Urgent</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Details *</label>
                  <textarea
                    rows={4}
                    required
                    value={supportForm.message}
                    onChange={(e) => setSupportForm({ ...supportForm, message: e.target.value })}
                    className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#C7A45A] text-[#08090C] font-bold uppercase rounded-lg cursor-pointer"
                >
                  Send Request to Atlas Team
                </button>
                {supportSent && <p className="text-emerald-400">Request submitted to your Atlas advisory desk.</p>}
              </form>

              <div className="lg:col-span-7 bg-[#171A20] border border-[#303744] rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-white">Your Support Tickets ({supportRequests.length})</h2>
                {supportRequests.length === 0 ? (
                  <p className="text-xs text-slate-400">No requests submitted yet.</p>
                ) : (
                  <div className="space-y-3">
                    {supportRequests.map((sr: any) => (
                      <div key={sr.id} className="p-4 bg-[#08090C] border border-[#303744] rounded-lg text-xs space-y-2">
                        <div className="flex justify-between">
                          <span className="font-bold text-white">{sr.subject}</span>
                          <span className="font-mono text-[#C7A45A]">{sr.status}</span>
                        </div>
                        <p className="text-slate-400">{sr.message}</p>
                        {sr.admin_reply && (
                          <div className="pt-2 border-t border-[#303744] text-emerald-300">
                            Atlas Response: {sr.admin_reply}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Invoice Payment Modal via reusable PaymentCheckout */}
      {payInvoiceTarget && (
        <div className="fixed inset-0 z-50 bg-[#08090C]/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-[#171A20] border border-[#303744] rounded-xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-3.5 bg-[#08090C] border-b border-[#303744]">
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#C7A45A]">
                Secure Invoice Checkout
              </span>
              <button
                type="button"
                onClick={() => {
                  setPayInvoiceTarget(null);
                  loadPortalData();
                }}
                className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <PaymentCheckout
              invoiceId={payInvoiceTarget.id}
              serverInvoice={payInvoiceTarget}
              useClientBackendApi={true}
              allowPartialPayment={false}
              className="border-0 rounded-none shadow-none"
              onSuccess={() => loadPortalData()}
            />
          </div>
        </div>
      )}

      <InvoicePdfModal invoice={pdfInvoice} onClose={() => setPdfInvoice(null)} />
    </div>
  );
};
