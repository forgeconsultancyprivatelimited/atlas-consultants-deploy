import React, { useState, useEffect, useMemo } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  FileText,
  Loader2,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { useCrm, formatCurrency } from '../../context/CrmContext';
import { CurrencyCode, Invoice } from '../../types/crm';
import { apiFetch, ensureRazorpayScriptLoaded } from '../../lib/api';
import { razorpayMethodOptions } from '../../lib/razorpayConfig';

export interface PaymentCheckoutSuccess {
  orderId: string;
  paymentId: string;
  signature: string;
  amountPaid: number;
  invoiceId: string;
  invoiceNumber: string;
  awaitingWebhookConfirmation?: boolean;
}

export interface ServerCheckoutInvoice {
  id: string;
  invoiceNumber: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  totalAmount: number;
  paidAmount: number;
  currency: CurrencyCode;
  status: string;
}

export interface PaymentCheckoutProps {
  invoiceId: string;
  serverInvoice?: ServerCheckoutInvoice;
  useClientBackendApi?: boolean;
  variant?: 'card' | 'button';
  buttonLabel?: string;
  allowPartialPayment?: boolean;
  className?: string;
  onSuccess?: (result: PaymentCheckoutSuccess) => void;
  onError?: (errorMessage: string) => void;
  onCancel?: () => void;
}

export const PaymentCheckout: React.FC<PaymentCheckoutProps> = ({
  invoiceId,
  serverInvoice,
  useClientBackendApi = false,
  variant = 'card',
  buttonLabel,
  allowPartialPayment = true,
  className = '',
  onSuccess,
  onError,
  onCancel,
}) => {
  const { invoices, recordPayment } = useCrm();

  const crmInvoice: Invoice | undefined = useMemo(
    () => invoices.find((inv) => inv.id === invoiceId || inv.invoiceNumber === invoiceId),
    [invoices, invoiceId]
  );

  const invoice = serverInvoice || crmInvoice;

  const remainingBalance = invoice
    ? Math.max(0, invoice.totalAmount - (invoice.paidAmount || 0))
    : 0;

  const [paymentMode, setPaymentMode] = useState<'full' | 'partial'>('full');
  const [customAmount, setCustomAmount] = useState<number>(remainingBalance);
  const [status, setStatus] = useState<
    'idle' | 'creating_order' | 'checkout_open' | 'verifying' | 'verified' | 'error' | 'cancelled'
  >('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [verifiedTx, setVerifiedTx] = useState<PaymentCheckoutSuccess | null>(null);

  useEffect(() => {
    setCustomAmount(remainingBalance);
    setPaymentMode('full');
    setStatus('idle');
    setErrorMessage(null);
    setVerifiedTx(null);
  }, [invoiceId]);

  useEffect(() => {
    if (status === 'idle') {
      setCustomAmount(remainingBalance);
    }
  }, [remainingBalance, status]);

  const effectivePartialAllowed = useClientBackendApi ? false : allowPartialPayment;
  const payableAmount =
    paymentMode === 'partial' && effectivePartialAllowed
      ? Math.min(remainingBalance, Math.max(0, Number(customAmount) || 0))
      : remainingBalance;

  const handleCheckout = async () => {
    if (!invoice) {
      const msg = `Invoice "${invoiceId}" could not be found.`;
      setErrorMessage(msg);
      setStatus('error');
      onError?.(msg);
      return;
    }

    const normalizedStatus = invoice.status.toUpperCase();
    if (normalizedStatus === 'PAID' || remainingBalance <= 0) {
      const msg = `Invoice ${invoice.invoiceNumber} is already settled in full.`;
      setErrorMessage(msg);
      setStatus('error');
      onError?.(msg);
      return;
    }

    if (normalizedStatus === 'CANCELLED' || normalizedStatus === 'REFUNDED') {
      const msg = `Invoice ${invoice.invoiceNumber} is ${invoice.status} and cannot accept payments.`;
      setErrorMessage(msg);
      setStatus('error');
      onError?.(msg);
      return;
    }

    const amountInPaise = Math.round(payableAmount * 100);
    if (!Number.isFinite(amountInPaise) || amountInPaise < 100) {
      const msg = 'Minimum payable amount is 1.00 unit (100 paise).';
      setErrorMessage(msg);
      setStatus('error');
      onError?.(msg);
      return;
    }

    setErrorMessage(null);
    setStatus('creating_order');

    try {
      const sdkReady = await ensureRazorpayScriptLoaded();
      if (!sdkReady || !window.Razorpay) {
        throw new Error('Razorpay checkout script failed to load. Check network access.');
      }

      let orderData: any;
      let publicKeyId = import.meta.env.VITE_RAZORPAY_KEY_ID || '';

      if (useClientBackendApi) {
        const orderRes = await apiFetch<any>(`/api/client/invoices/${invoice.id}/create-order`, {
          method: 'POST',
        });
        if (!orderRes.ok || !orderRes.data?.order_id) {
          throw new Error(orderRes.data?.error || `Order creation failed (HTTP ${orderRes.status}).`);
        }
        orderData = orderRes.data;
        if (orderData.key_id) publicKeyId = orderData.key_id;
      } else {
        const cfgRes = await apiFetch<any>('/api/public/config');
        if (cfgRes.ok && cfgRes.data?.razorpayKeyId) {
          publicKeyId = cfgRes.data.razorpayKeyId;
        }
        const orderRes = await apiFetch<any>('/api/create-order', {
          method: 'POST',
          body: JSON.stringify({
            amount: amountInPaise,
            currency: invoice.currency,
            receipt: `${invoice.invoiceNumber}-${Date.now()}`.slice(0, 40),
            notes: {
              invoiceId: invoice.id,
              invoiceNumber: invoice.invoiceNumber,
              clientId: invoice.clientId,
              clientName: invoice.clientName,
            },
          }),
        });
        if (!orderRes.ok || !orderRes.data?.order_id) {
          throw new Error(orderRes.data?.error || `Order creation failed (HTTP ${orderRes.status}).`);
        }
        orderData = orderRes.data;
      }

      if (!publicKeyId) {
        throw new Error('Razorpay Public Key ID is not configured.');
      }

      setStatus('checkout_open');

      const rzp = new window.Razorpay({
        ...razorpayMethodOptions(orderData.amount, orderData.currency),
        key: publicKeyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Atlas Consultants',
        description: `Invoice ${invoice.invoiceNumber} — ${invoice.clientName}`,
        order_id: orderData.order_id,
        prefill: orderData.prefill || {
          name: invoice.clientName,
          email: invoice.clientEmail,
        },
        notes: {
          invoiceId: invoice.id,
          invoiceNumber: invoice.invoiceNumber,
        },
        theme: {
          color: '#C7A45A',
        },
        modal: {
          ondismiss: () => {
            setStatus((current) => {
              if (current === 'checkout_open') {
                setErrorMessage('Checkout dismissed before payment completion.');
                onCancel?.();
                return 'cancelled';
              }
              return current;
            });
          },
        },
        handler: async (response) => {
          setStatus('verifying');
          setErrorMessage(null);

          try {
            const verifyEndpoint = useClientBackendApi
              ? '/api/client/payments/verify'
              : '/api/verify-payment';

            const verifyRes = await apiFetch<any>(verifyEndpoint, {
              method: 'POST',
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            if (!verifyRes.ok || !verifyRes.data?.verified) {
              throw new Error(
                verifyRes.data?.error || 'Payment signature verification failed. Invoice not marked as paid.'
              );
            }

            if (!useClientBackendApi && crmInvoice) {
              recordPayment({
                clientId: crmInvoice.clientId,
                clientName: crmInvoice.clientName,
                invoiceId: crmInvoice.id,
                invoiceNumber: crmInvoice.invoiceNumber,
                paymentDate: new Date().toISOString().slice(0, 10),
                amount: payableAmount,
                currency: crmInvoice.currency,
                paymentMethod: 'Credit Card',
                transactionReference: response.razorpay_payment_id,
                status: 'Confirmed',
              });
            }

            const successResult: PaymentCheckoutSuccess = {
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
              amountPaid: payableAmount,
              invoiceId: invoice.id,
              invoiceNumber: invoice.invoiceNumber,
              awaitingWebhookConfirmation: Boolean(verifyRes.data?.awaitingWebhookConfirmation),
            };

            setVerifiedTx(successResult);
            setStatus('verified');
            onSuccess?.(successResult);
          } catch (verifyErr: any) {
            const msg = verifyErr?.message || 'Unable to verify payment signature.';
            setErrorMessage(msg);
            setStatus('error');
            onError?.(msg);
          }
        },
      });

      rzp.on('payment.failed', (failureResp) => {
        const msg =
          failureResp?.error?.description ||
          failureResp?.error?.reason ||
          'Payment failed in Razorpay.';
        setErrorMessage(`Payment failed: ${msg}`);
        setStatus('error');
        onError?.(msg);
      });

      rzp.open();
    } catch (err: any) {
      const msg = err?.message || 'Unable to launch Razorpay checkout.';
      setErrorMessage(msg);
      setStatus('error');
      onError?.(msg);
    }
  };

  if (variant === 'button') {
    const isBusy =
      status === 'creating_order' || status === 'checkout_open' || status === 'verifying';
    const normStatus = invoice?.status?.toUpperCase();
    const isDisabled = !invoice || normStatus === 'PAID' || normStatus === 'CANCELLED' || normStatus === 'REFUNDED' || isBusy;

    return (
      <div className={`inline-flex flex-col items-end gap-1 ${className}`}>
        <button
          type="button"
          onClick={handleCheckout}
          disabled={isDisabled}
          className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider bg-[#C7A45A] hover:bg-[#d5b367] disabled:opacity-50 text-[#08090C] rounded flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          title={
            invoice
              ? `Pay ${formatCurrency(remainingBalance, invoice.currency)} for ${invoice.invoiceNumber} via Razorpay`
              : 'Invoice not found'
          }
        >
          {status === 'creating_order' ? (
            <>
              <span className="w-2.5 h-2.5 rounded-full bg-[#08090C]/30 animate-pulse" />
              <span className="inline-block w-14 h-2.5 rounded bg-[#08090C]/25 animate-pulse" />
            </>
          ) : isBusy ? (
            <>
              <Loader2 size={11} className="animate-spin" />
              <span>{status === 'verifying' ? 'Verifying...' : 'Checkout Open...'}</span>
            </>
          ) : (
            <>
              <CreditCard size={11} />
              <span>{buttonLabel || (normStatus === 'PAID' ? 'Paid' : 'Pay Invoice')}</span>
            </>
          )}
        </button>

        {errorMessage && (status === 'error' || status === 'cancelled') && (
          <span className="text-[10px] text-rose-400 max-w-[200px] text-right leading-tight">
            {errorMessage}
          </span>
        )}
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className={`bg-[#171A20] border border-[#303744] rounded-xl p-6 text-xs text-slate-400 flex items-center gap-3 ${className}`}>
        <AlertCircle size={16} className="text-rose-400 shrink-0" />
        <span>No invoice found matching ID: <strong className="text-white font-mono">{invoiceId}</strong></span>
      </div>
    );
  }

  const normalizedInvStatus = invoice.status.toUpperCase();

  return (
    <div className={`bg-[#171A20] border border-[#303744] rounded-xl p-6 space-y-5 shadow-xl ${className}`}>
      <div className="flex items-start justify-between gap-4 border-b border-[#303744] pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#081D3A] border border-[#C7A45A]/50 flex items-center justify-center text-[#C7A45A] shrink-0">
            <FileText size={18} />
          </div>
          <div>
            <div className="text-[10px] font-mono text-[#C7A45A] uppercase tracking-wider">
              Invoice Checkout · {invoice.invoiceNumber}
            </div>
            <h3 className="text-base font-bold text-white font-heading">{invoice.clientName}</h3>
            <div className="text-[11px] text-slate-400">{invoice.clientEmail}</div>
          </div>
        </div>

        <span className="text-[11px] font-mono uppercase text-slate-300">
          {invoice.status}
        </span>
      </div>

      {/* Subtle Skeleton Loading State during Order Creation API Call */}
      {status === 'creating_order' ? (
        <div className="space-y-4" aria-busy="true" aria-label="Creating Razorpay order">
          <div className="grid grid-cols-3 gap-3 bg-[#08090C] border border-[#303744] rounded-lg p-3.5">
            {[0, 1, 2].map((col) => (
              <div key={col} className="space-y-2 animate-pulse">
                <div className="h-2.5 w-16 bg-[#303744]/70 rounded" />
                <div className="h-4 w-20 bg-[#303744] rounded" />
              </div>
            ))}
          </div>
          <div className="h-10 w-full bg-[#08090C] border border-[#303744] rounded-lg animate-pulse" />
          <div className="w-full py-3 bg-[#C7A45A]/80 text-[#08090C] font-bold text-xs uppercase tracking-wider rounded-lg flex items-center justify-center gap-2">
            <Loader2 size={14} className="animate-spin" />
            <span>Initializing Secure Razorpay Order...</span>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3 bg-[#08090C] border border-[#303744] rounded-lg p-3.5 text-xs">
            <div>
              <div className="text-[10px] font-mono text-slate-400 uppercase">Invoice Total</div>
              <div className="font-mono font-bold text-white mt-0.5 tabular-nums">
                {formatCurrency(invoice.totalAmount, invoice.currency)}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-mono text-slate-400 uppercase">Paid So Far</div>
              <div className="font-mono font-bold text-emerald-400 mt-0.5 tabular-nums">
                {formatCurrency(invoice.paidAmount || 0, invoice.currency)}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-mono text-slate-400 uppercase">Balance Due</div>
              <div className="font-mono font-bold text-[#C7A45A] mt-0.5 tabular-nums">
                {formatCurrency(remainingBalance, invoice.currency)}
              </div>
            </div>
          </div>

          {status === 'verified' && verifiedTx ? (
            <div className="p-4 bg-emerald-950/30 border border-emerald-500/40 rounded-lg space-y-2 text-xs">
              <div className="flex items-center gap-2 text-emerald-400 font-bold">
                <CheckCircle2 size={16} />
                <span>
                  {verifiedTx.awaitingWebhookConfirmation
                    ? 'Payment Signature Verified — Awaiting Final Webhook Capture'
                    : 'Payment Verified & Settled'}
                </span>
              </div>
              <div className="font-mono text-[11px] text-slate-300 space-y-1 tabular-nums">
                <div>Payment ID: <span className="text-white">{verifiedTx.paymentId}</span></div>
                <div>Order ID: <span className="text-white">{verifiedTx.orderId}</span></div>
                <div>Amount: <span className="text-[#C7A45A]">{formatCurrency(verifiedTx.amountPaid, invoice.currency)}</span></div>
              </div>
            </div>
          ) : normalizedInvStatus === 'PAID' || remainingBalance <= 0 ? (
            <div className="p-4 bg-emerald-950/20 border border-emerald-800/50 rounded-lg flex items-center gap-2.5 text-xs text-emerald-300">
              <CheckCircle2 size={16} className="shrink-0" />
              <span>This invoice has been settled in full. No outstanding balance remains.</span>
            </div>
          ) : (
            <>
              {effectivePartialAllowed && (
                <div className="space-y-2.5 text-xs">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMode('full')}
                      className={`flex-1 py-2 px-3 rounded-lg border font-medium transition-colors cursor-pointer ${
                        paymentMode === 'full'
                          ? 'bg-[#081D3A] border-[#C7A45A] text-white'
                          : 'bg-[#08090C] border-[#303744] text-slate-400 hover:text-white'
                      }`}
                    >
                      Full Balance ({formatCurrency(remainingBalance, invoice.currency)})
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMode('partial')}
                      className={`flex-1 py-2 px-3 rounded-lg border font-medium transition-colors cursor-pointer ${
                        paymentMode === 'partial'
                          ? 'bg-[#081D3A] border-[#C7A45A] text-white'
                          : 'bg-[#08090C] border-[#303744] text-slate-400 hover:text-white'
                      }`}
                    >
                      Partial Payment
                    </button>
                  </div>

                  {paymentMode === 'partial' && (
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                        Amount to Pay ({invoice.currency})
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={remainingBalance}
                        step="1"
                        value={customAmount}
                        onChange={(e) => setCustomAmount(Number(e.target.value))}
                        className="w-full bg-[#08090C] border border-[#303744] focus:border-[#C7A45A] rounded-lg px-3.5 py-2 text-xs text-white font-mono tabular-nums"
                      />
                    </div>
                  )}
                </div>
              )}

              {(status === 'error' || status === 'cancelled') && errorMessage && (
                <div className="p-3 bg-rose-950/40 border border-rose-500/40 rounded-lg flex items-start gap-2 text-xs text-rose-300">
                  <AlertCircle size={15} className="shrink-0 mt-0.5 text-rose-400" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleCheckout}
                disabled={
                  normalizedInvStatus === 'CANCELLED' ||
                  normalizedInvStatus === 'REFUNDED' ||
                  status === 'checkout_open' ||
                  status === 'verifying'
                }
                className="w-full py-3 bg-[#C7A45A] hover:bg-[#d5b367] disabled:opacity-60 text-[#08090C] font-bold text-xs uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                {status === 'checkout_open' && (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Awaiting Payment Completion...</span>
                  </>
                )}
                {status === 'verifying' && (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Verifying Signature...</span>
                  </>
                )}
                {(status === 'idle' || status === 'error' || status === 'cancelled') && (
                  <>
                    <Lock size={13} />
                    <span>
                      {buttonLabel || `Pay ${formatCurrency(payableAmount, invoice.currency)} via Razorpay`}
                    </span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                <ShieldCheck size={13} className="text-[#C7A45A]" />
                <span>Secured by Razorpay Standard Checkout & HMAC-SHA256 verification</span>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default PaymentCheckout;
