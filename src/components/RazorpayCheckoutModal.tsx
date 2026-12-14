import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';
import { CurrencyCode } from '../types/crm';
import { CURRENCY_SYMBOLS } from '../context/CrmContext';
import { razorpayMethodOptions } from '../lib/razorpayConfig';

export interface RazorpayVerifiedDetails {
  orderId: string;
  paymentId: string;
  signature: string;
  amountPaid: number;
  currency: CurrencyCode;
  payerName: string;
  payerEmail: string;
  payerPhone: string;
}

interface RazorpayCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  amount: number;
  currency?: CurrencyCode;
  receiptPrefix?: string;
  prefillName?: string;
  prefillEmail?: string;
  prefillContact?: string;
  allowRetainerSplit?: boolean;
  onPaymentVerified?: (details: RazorpayVerifiedDetails) => void;
}

export const RazorpayCheckoutModal: React.FC<RazorpayCheckoutModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  amount,
  currency = 'INR',
  receiptPrefix = 'ATL-ORD',
  prefillName = '',
  prefillEmail = '',
  prefillContact = '',
  allowRetainerSplit = false,
  onPaymentVerified,
}) => {
  const [payerName, setPayerName] = useState(prefillName);
  const [payerEmail, setPayerEmail] = useState(prefillEmail);
  const [payerPhone, setPayerPhone] = useState(prefillContact);
  const [paymentOption, setPaymentOption] = useState<'full' | 'retainer40' | 'token10' | 'custom'>(
    allowRetainerSplit ? 'retainer40' : 'full'
  );
  const [customAmount, setCustomAmount] = useState<number>(Math.max(1, Math.round(amount * 0.4)));

  const [status, setStatus] = useState<
    'idle' | 'creating_order' | 'checkout_open' | 'verifying' | 'verified' | 'error' | 'cancelled'
  >('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [verifiedData, setVerifiedData] = useState<RazorpayVerifiedDetails | null>(null);

  useEffect(() => {
    if (isOpen) {
      setPayerName(prefillName);
      setPayerEmail(prefillEmail);
      setPayerPhone(prefillContact);
      setPaymentOption(allowRetainerSplit ? 'retainer40' : 'full');
      setCustomAmount(Math.max(1, Math.round(amount * 0.4)));
      setStatus('idle');
      setErrorMessage(null);
      setVerifiedData(null);
    }
  }, [isOpen, prefillName, prefillEmail, prefillContact, allowRetainerSplit, amount]);

  if (!isOpen) return null;

  const computedPayableAmount = (() => {
    if (!allowRetainerSplit) return amount;
    if (paymentOption === 'full') return amount;
    if (paymentOption === 'retainer40') return Math.round(amount * 0.4);
    if (paymentOption === 'token10') return Math.round(amount * 0.1);
    return Number(customAmount) || 0;
  })();

  const currencySymbol = CURRENCY_SYMBOLS[currency] || '₹';

  const ensureRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const existingScript = document.querySelector(
        'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
      ) as HTMLScriptElement | null;

      if (existingScript) {
        existingScript.addEventListener('load', () => resolve(Boolean(window.Razorpay)), { once: true });
        existingScript.addEventListener('error', () => resolve(false), { once: true });
        setTimeout(() => resolve(Boolean(window.Razorpay)), 2500);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(Boolean(window.Razorpay));
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayNow = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!payerName.trim() || !payerEmail.trim()) {
      setErrorMessage('Please enter your full name and corporate email before checkout.');
      setStatus('error');
      return;
    }

    const amountInPaise = Math.round(computedPayableAmount * 100);
    if (!Number.isFinite(amountInPaise) || amountInPaise < 100) {
      setErrorMessage('Minimum payable amount is 1.00 unit (100 paise).');
      setStatus('error');
      return;
    }

    let razorpayKeyId = import.meta.env.VITE_RAZORPAY_KEY_ID || '';

    setStatus('creating_order');

    try {
      const sdkLoaded = await ensureRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        throw new Error('Failed to load Razorpay Checkout SDK. Please verify your network connection.');
      }

      if (!razorpayKeyId) {
        const cfgRes = await fetch('/api/public/config');
        if (cfgRes.ok) {
          const cfg = await cfgRes.json();
          razorpayKeyId = cfg?.razorpayKeyId || '';
        }
      }
      if (!razorpayKeyId) {
        throw new Error('Razorpay Public Key ID (VITE_RAZORPAY_KEY_ID) is missing in environment configuration.');
      }

      // STEP 1: Call backend to create order
      const createRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: amountInPaise,
          currency,
          receipt: `${receiptPrefix}-${Date.now()}`.slice(0, 40),
          notes: {
            mandate: title.slice(0, 120),
            clientName: payerName.trim(),
            clientEmail: payerEmail.trim(),
          },
        }),
      });

      const orderPayload = await createRes.json();
      if (!createRes.ok || !orderPayload.order_id) {
        throw new Error(orderPayload.error || `Order creation failed (HTTP ${createRes.status}).`);
      }

      // STEP 2: Open Razorpay Checkout modal
      setStatus('checkout_open');

      const rzp = new window.Razorpay({
        ...razorpayMethodOptions(orderPayload.amount, orderPayload.currency),
        key: razorpayKeyId,
        amount: orderPayload.amount,
        currency: orderPayload.currency,
        name: 'Atlas Consultants',
        description: title,
        order_id: orderPayload.order_id,
        prefill: {
          name: payerName.trim(),
          email: payerEmail.trim(),
          contact: payerPhone.trim() || undefined,
        },
        notes: {
          engagement: title,
        },
        theme: {
          color: '#C7A45A',
        },
        modal: {
          ondismiss: () => {
            setStatus((current) => {
              if (current === 'checkout_open') {
                setErrorMessage('Payment modal was closed before completing payment.');
                return 'cancelled';
              }
              return current;
            });
          },
        },
        handler: async (response) => {
          // STEP 3: Send all three Razorpay fields to backend for HMAC-SHA256 verification
          setStatus('verifying');
          setErrorMessage(null);

          try {
            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyPayload = await verifyRes.json();
            if (!verifyRes.ok || !verifyPayload.verified) {
              throw new Error(
                verifyPayload.error || 'Payment signature verification failed. Payment not confirmed.'
              );
            }

            const confirmedDetails: RazorpayVerifiedDetails = {
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
              amountPaid: computedPayableAmount,
              currency,
              payerName: payerName.trim(),
              payerEmail: payerEmail.trim(),
              payerPhone: payerPhone.trim(),
            };

            setVerifiedData(confirmedDetails);
            setStatus('verified');
            if (onPaymentVerified) {
              onPaymentVerified(confirmedDetails);
            }
          } catch (verifyErr: any) {
            setErrorMessage(
              verifyErr?.message || 'Unable to verify payment signature on the server.'
            );
            setStatus('error');
          }
        },
      });

      rzp.on('payment.failed', (failureResp) => {
        const desc =
          failureResp?.error?.description ||
          failureResp?.error?.reason ||
          'Transaction declined or failed in Razorpay.';
        setErrorMessage(`Payment failed: ${desc}`);
        setStatus('error');
      });

      rzp.open();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Unable to initiate Razorpay checkout.');
      setStatus('error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-[#171A20] border border-[#303744] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 bg-[#08090C] border-b border-[#303744] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#081D3A] border border-[#C7A45A] flex items-center justify-center text-[#C7A45A]">
              <CreditCard size={18} />
            </div>
            <div>
              <div className="text-[10px] font-mono text-[#C7A45A] uppercase tracking-wider">
                Razorpay Standard Web Checkout
              </div>
              <h2 className="text-base sm:text-lg font-bold text-white leading-tight">
                {title}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
            aria-label="Close checkout dialog"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
          {status === 'verified' && verifiedData ? (
            <div className="text-center space-y-5 py-4">
              <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500 flex items-center justify-center text-emerald-400 mx-auto">
                <CheckCircle2 size={30} />
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-mono text-emerald-400 uppercase tracking-wider">
                  HMAC-SHA256 SIGNATURE VERIFIED
                </div>
                <h3 className="text-xl font-bold text-white font-heading">
                  Payment Confirmed
                </h3>
                <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">
                  Your payment of{' '}
                  <span className="text-white font-bold font-mono">
                    {currencySymbol}
                    {verifiedData.amountPaid.toLocaleString('en-IN')}
                  </span>{' '}
                  has been verified and recorded cleanly.
                </p>
              </div>

              <div className="p-4 bg-[#08090C] border border-[#303744] rounded-xl text-left space-y-2 text-xs font-mono">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Payment ID:</span>
                  <span className="text-[#C7A45A] font-semibold break-all">{verifiedData.paymentId}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Order ID:</span>
                  <span className="text-white break-all">{verifiedData.orderId}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Client:</span>
                  <span className="text-white font-sans">{verifiedData.payerName}</span>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-full py-3 bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] font-bold text-xs uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
              >
                Done & Return
              </button>
            </div>
          ) : (
            <form onSubmit={handlePayNow} className="space-y-4">
              {subtitle && (
                <p className="text-xs text-slate-300 leading-relaxed">{subtitle}</p>
              )}

              {/* Payment Schedule Selection */}
              {allowRetainerSplit && (
                <div className="space-y-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                    Select Payment Schedule
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setPaymentOption('retainer40')}
                      className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                        paymentOption === 'retainer40'
                          ? 'bg-[#081D3A] border-[#C7A45A] text-white'
                          : 'bg-[#08090C] border-[#303744] text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <div className="font-semibold">40% Mobilization</div>
                      <div className="font-mono text-[#C7A45A] text-[11px]">
                        {currencySymbol}
                        {Math.round(amount * 0.4).toLocaleString('en-IN')}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentOption('full')}
                      className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                        paymentOption === 'full'
                          ? 'bg-[#081D3A] border-[#C7A45A] text-white'
                          : 'bg-[#08090C] border-[#303744] text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <div className="font-semibold">100% Full Mandate</div>
                      <div className="font-mono text-[#C7A45A] text-[11px]">
                        {currencySymbol}
                        {amount.toLocaleString('en-IN')}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentOption('token10')}
                      className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                        paymentOption === 'token10'
                          ? 'bg-[#081D3A] border-[#C7A45A] text-white'
                          : 'bg-[#08090C] border-[#303744] text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <div className="font-semibold">10% Discovery Hold</div>
                      <div className="font-mono text-[#C7A45A] text-[11px]">
                        {currencySymbol}
                        {Math.round(amount * 0.1).toLocaleString('en-IN')}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentOption('custom')}
                      className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                        paymentOption === 'custom'
                          ? 'bg-[#081D3A] border-[#C7A45A] text-white'
                          : 'bg-[#08090C] border-[#303744] text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <div className="font-semibold">Custom Deposit</div>
                      <div className="font-mono text-slate-400 text-[11px]">Min {currencySymbol}1</div>
                    </button>
                  </div>

                  {paymentOption === 'custom' && (
                    <div className="pt-1">
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                        Custom Payable Amount ({currency})
                      </label>
                      <input
                        type="number"
                        min={1}
                        step="1"
                        value={customAmount}
                        onChange={(e) => setCustomAmount(Number(e.target.value))}
                        className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-3.5 py-2 text-xs text-white font-mono"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Client Prefill Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-1">
                    Full Name <span className="text-[#C7A45A]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={payerName}
                    onChange={(e) => setPayerName(e.target.value)}
                    placeholder="e.g. Rohan Mehta"
                    className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-3 py-2.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-1">
                    Corporate Email <span className="text-[#C7A45A]">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={payerEmail}
                    onChange={(e) => setPayerEmail(e.target.value)}
                    placeholder="rohan@company.com"
                    className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-3 py-2.5 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-1">
                  Phone / WhatsApp Number (For Razorpay OTP)
                </label>
                <input
                  type="tel"
                  value={payerPhone}
                  onChange={(e) => setPayerPhone(e.target.value)}
                  placeholder="+91 63622 43524"
                  className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-3 py-2.5 text-xs text-white"
                />
              </div>

              {/* Error / Cancel Alert */}
              {(status === 'error' || status === 'cancelled') && errorMessage && (
                <div className="p-3 bg-rose-950/40 border border-rose-500/40 rounded-lg flex items-start gap-2.5 text-xs text-rose-300">
                  <AlertCircle size={15} className="shrink-0 mt-0.5 text-rose-400" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Total Summary */}
              <div className="p-4 bg-[#08090C] border border-[#303744] rounded-xl flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    Payable Now ({currency})
                  </div>
                  <div className="text-xl font-extrabold text-white font-mono">
                    {currencySymbol}
                    {computedPayableAmount.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <ShieldCheck size={14} className="text-[#C7A45A]" />
                  <span>256-bit Secured</span>
                </div>
              </div>

              {/* Submit / Pay CTA */}
              <button
                type="submit"
                disabled={
                  status === 'creating_order' ||
                  status === 'checkout_open' ||
                  status === 'verifying'
                }
                className="w-full py-3.5 bg-[#C7A45A] hover:bg-[#d5b367] disabled:opacity-60 text-[#08090C] font-bold text-xs uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg"
              >
                {status === 'creating_order' && (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Creating Razorpay Order...</span>
                  </>
                )}
                {status === 'checkout_open' && (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Complete Payment in Razorpay Window...</span>
                  </>
                )}
                {status === 'verifying' && (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Verifying Payment Signature...</span>
                  </>
                )}
                {(status === 'idle' || status === 'error' || status === 'cancelled') && (
                  <>
                    <Lock size={13} />
                    <span>
                      Pay {currencySymbol}
                      {computedPayableAmount.toLocaleString('en-IN')} via Razorpay
                    </span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
