import React, { useState } from 'react';
import { useCrm } from '../context/CrmContext';
import { PageId } from '../types';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  CreditCard,
  Globe,
  Loader2,
  MapPin,
  ShieldCheck,
  Video,
} from 'lucide-react';
import { razorpayMethodOptions } from '../lib/razorpayConfig';
import { COUNTRIES, buildTimezoneOptions, detectBrowserTimezone } from '../lib/worldData';
import { DatePicker } from '../components/DatePicker';

type SessionType = 'FOUNDER' | 'STANDARD';

// Display only - the server sets the real amount that is charged.
const GST_RATE = 0.18;
const CONSULTATION_FEES: Record<SessionType, { label: string; blurb: string; baseINR: number; baseUSD: number }> = {
  FOUNDER: {
    label: 'Consultation with the Founder',
    blurb: 'A focused one-to-one strategy session directly with the founder.',
    baseINR: 15000,
    baseUSD: 200,
  },
  STANDARD: {
    label: 'Normal Consulting',
    blurb: 'A discovery session with one of our senior consulting partners.',
    baseINR: 2500,
    baseUSD: 50,
  },
};
const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

interface BookConsultationViewProps {
  onNavigate: (page: PageId) => void;
  onOpenContact?: (prefillNote?: string) => void;
}

const TIMEZONE_OPTIONS = buildTimezoneOptions();

const TIME_SLOTS = [
  '10:00 AM',
  '11:30 AM',
  '02:00 PM',
  '03:30 PM',
  '05:00 PM',
  '06:30 PM',
  '08:00 PM (US/UK friendly)',
];

export const BookConsultationView: React.FC<BookConsultationViewProps> = ({ onNavigate }) => {
  const { bookMeeting } = useCrm();

  const [clientName, setClientName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('India');
  const [timezone, setTimezone] = useState(() => {
    const detected = detectBrowserTimezone();
    return TIMEZONE_OPTIONS.some((t) => t.value === detected) ? detected : 'Asia/Kolkata';
  });
  const [date, setDate] = useState(new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[1]);
  const [serviceInterested, setServiceInterested] = useState('Strategy & Growth Advisory');
  const [meetingType, setMeetingType] = useState<'Video Call (Google Meet)' | 'Phone Call' | 'In-Person Consultation'>('Video Call (Google Meet)');
  const [notes, setNotes] = useState('');

  const [sessionType, setSessionType] = useState<SessionType>('STANDARD');
  const [isPaying, setIsPaying] = useState(false);
  const [payError, setPayError] = useState('');
  const [paidTotal, setPaidTotal] = useState(0);
  const [paidCurrency, setPaidCurrency] = useState('INR');
  const [isBooked, setIsBooked] = useState(false);
  const [bookedMeetingCode, setBookedMeetingCode] = useState('');

  // India: INR + 18% GST. Anywhere else: USD, no GST.
  const isIndia = country === 'India';
  const feeInfo = CONSULTATION_FEES[sessionType];
  const baseFee = isIndia ? feeInfo.baseINR : feeInfo.baseUSD;
  const gstFee = isIndia ? Math.round(baseFee * GST_RATE) : 0;
  const totalFee = baseFee + gstFee;
  const money = (n: number) => (isIndia ? inr(n) : usd(n));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !email.trim()) {
      alert('Please provide your name and work email.');
      return;
    }

    setPayError('');
    setIsPaying(true);
    try {
      // 1. The server prices the session and creates the Razorpay order.
      const orderRes = await fetch('/api/public/consultation/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionType,
          name: clientName,
          email,
          phone,
          company: companyName,
          country,
          timezone,
          date,
          timeSlot,
          meetingFormat: meetingType,
          focusArea: serviceInterested,
          agenda: notes,
        }),
      });
      const order = await orderRes.json();
      if (!orderRes.ok) throw new Error(order.error || 'Could not start the payment.');

      // 2. Load Razorpay Checkout.
      const w = window as any;
      if (!w.Razorpay) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.onload = () => resolve();
          script.onerror = () => reject(new Error('Could not load the payment window. Check your connection.'));
          document.body.appendChild(script);
        });
      }

      // 3. Open checkout; confirm the booking only after the server verifies the payment.
      const rzp = new w.Razorpay({
        ...razorpayMethodOptions(order.amount, order.currency),
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: 'Atlas Consultants',
        description: `${order.label} (incl. 18% GST)`,
        prefill: { name: clientName.trim(), email: email.trim(), contact: phone.trim() || undefined },
        theme: { color: '#C7A45A' },
        modal: {
          ondismiss: () => {
            setIsPaying(false);
            setPayError('Payment was not completed, so the booking has not been confirmed.');
          },
        },
        handler: async (response: any) => {
          try {
            const verifyRes = await fetch('/api/public/consultation/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verified = await verifyRes.json();
            if (!verifyRes.ok || !verified.verified) throw new Error(verified.error || 'Verification failed.');

            bookMeeting({
              clientName,
              companyName: companyName || `${clientName}'s Organization`,
              email,
              phone,
              country,
              timezone,
              date,
              timeSlot,
              serviceInterested,
              meetingType,
              notes,
              status: 'Confirmed',
            });
            setPaidTotal(order.breakdown.total);
            setPaidCurrency(order.breakdown.currency);
            setBookedMeetingCode(verified.bookingCode);
            setIsBooked(true);
          } catch (err: any) {
            setPayError(
              `${err?.message || 'Verification failed.'} If money was deducted, contact enquiries@atlasconsultants.com with payment ID ${response.razorpay_payment_id}.`
            );
          } finally {
            setIsPaying(false);
          }
        },
      });
      rzp.on('payment.failed', (resp: any) => {
        setIsPaying(false);
        setPayError(resp?.error?.description || 'Payment failed. Please try again.');
      });
      rzp.open();
    } catch (err: any) {
      setIsPaying(false);
      setPayError(err?.message || 'Something went wrong. Please try again.');
    }
  };

  if (isBooked) {
    return (
      <div className="w-full bg-[#08090C] py-24 min-h-[80vh] flex items-center justify-center px-6">
        <div className="bg-[#171A20] border border-[#C7A45A]/50 rounded-2xl p-8 sm:p-12 max-w-xl w-full text-center space-y-6 shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-[#081D3A] border border-[#C7A45A] flex items-center justify-center text-[#C7A45A] mx-auto">
            <CheckCircle2 size={32} />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A]">
              BRIEFING CONFIRMED // CALENDAR SYNCED
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
              Consultation Scheduled
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md mx-auto">
              Thank you, {clientName}. Your discovery session with our senior advisory partners has been reserved. 
              A Google Meet invitation has been generated.
            </p>
          </div>

          <div className="p-4 bg-[#08090C] rounded-xl border border-[#303744] text-xs text-left space-y-2 font-mono">
            <div className="flex justify-between text-slate-400">
              <span>Confirmation Ref:</span>
              <span className="text-[#C7A45A] font-bold">{bookedMeetingCode}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Date & Slot:</span>
              <span className="text-white">{date} @ {timeSlot}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Timezone:</span>
              <span className="text-white">{TIMEZONE_OPTIONS.find((t) => t.value === timezone)?.label || timezone}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Format:</span>
              <span className="text-white">{meetingType}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Session:</span>
              <span className="text-white">{CONSULTATION_FEES[sessionType].label}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Amount paid (incl. GST):</span>
              <span className="text-white">{paidCurrency === 'INR' ? inr(paidTotal) : `${usd(paidTotal)} USD`}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Participant:</span>
              <span className="text-white">{email}</span>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => onNavigate('home')}
              className="w-full sm:w-auto px-6 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#171A20] hover:bg-[#303744] text-white border border-[#303744] rounded-lg transition-colors cursor-pointer"
            >
              Return to Homepage
            </button>
            <button
              onClick={() => {
                setIsBooked(false);
                setClientName('');
                setEmail('');
                setNotes('');
              }}
              className="w-full sm:w-auto px-6 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#C7A45A] hover:bg-[#d5b367] text-[#08090C] rounded-lg transition-colors cursor-pointer"
            >
              Schedule Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#08090C] min-h-screen">
      {/* Hero Header */}
      <section className="py-20 md:py-28 border-b border-[#303744]/40 atlas-grid-bg relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="max-w-3xl space-y-6">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A] flex items-center gap-2">
              <Calendar size={14} />
              <span>EXECUTIVE DISCOVERY SESSIONS</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-[1.08] text-balance">
              Book a strategic <span className="text-[#C7A45A]">consultation.</span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 leading-relaxed">
              Serving domestic leaders across India and enterprise clients worldwide (USA, UK, UAE, Canada, Australia). 
              Schedule a focused 45-minute discovery briefing with our managing partners.
            </p>
          </div>
        </div>
      </section>

      {/* Main Booking Interface */}
      <section className="py-20 border-b border-[#303744]/40">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Column: Booking Form */}
            <div className="lg:col-span-8 bg-[#171A20] border border-[#303744] rounded-2xl p-6 sm:p-10 shadow-2xl">
              <form onSubmit={handleSubmit} className="space-y-6 text-xs">
                {/* 1. Timezone & Location Selection */}
                <div className="border-b border-[#303744]/60 pb-6 space-y-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
                    <Globe size={14} className="text-[#C7A45A]" />
                    <span>01. Select Your Geographic Time Zone</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-300 font-medium mb-1">Your Operating Timezone *</label>
                      <select
                        value={timezone}
                        onChange={(e) => setTimezone(e.target.value)}
                        className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2.5 text-white focus:border-[#C7A45A]"
                      >
                        {TIMEZONE_OPTIONS.map((tz) => (
                          <option key={tz.value} value={tz.value}>
                            {tz.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-300 font-medium mb-1">Country of Operation *</label>
                      <select
                        required
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2.5 text-white focus:border-[#C7A45A]"
                      >
                        {COUNTRIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* 2. Date & Time Selection */}
                <div className="border-b border-[#303744]/60 pb-6 space-y-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
                    <Clock size={14} className="text-[#C7A45A]" />
                    <span>02. Choose Consultation Date & Time</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-300 font-medium mb-1">Target Date *</label>
                      <DatePicker value={date} onChange={setDate} />
                      <div className="text-[11px] text-slate-400 mt-1.5">Selected: <span className="text-white">{date}</span></div>
                    </div>

                    <div>
                      <label className="block text-slate-300 font-medium mb-1">Preferred Time Window *</label>
                      <select
                        value={timeSlot}
                        onChange={(e) => setTimeSlot(e.target.value)}
                        className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2.5 text-white focus:border-[#C7A45A]"
                      >
                        {TIME_SLOTS.map((ts) => (
                          <option key={ts} value={ts}>
                            {ts}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Meeting Format</label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {(['Video Call (Google Meet)', 'Phone Call', 'In-Person Consultation'] as const).map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => setMeetingType(fmt)}
                          className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                            meetingType === fmt
                              ? 'bg-[#123B73] border-[#C7A45A] text-white font-semibold'
                              : 'bg-[#08090C] border-[#303744] text-slate-400 hover:text-white'
                          }`}
                        >
                          {fmt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 3. Executive Contact Details */}
                <div className="space-y-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
                    <Compass size={14} className="text-[#C7A45A]" />
                    <span>03. Executive & Organization Details</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-300 font-medium mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Vikramaditya Singhania / Sarah Jenkins"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2.5 text-white focus:border-[#C7A45A]"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-300 font-medium mb-1">Company / Organization *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Singhania Industrial Holdings"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2.5 text-white focus:border-[#C7A45A]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-300 font-medium mb-1">Corporate Email *</label>
                      <input
                        type="email"
                        required
                        placeholder="v.singhania@enterprise.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2.5 text-white focus:border-[#C7A45A]"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-300 font-medium mb-1">Direct Phone / WhatsApp</label>
                      <input
                        type="tel"
                        placeholder="+91 63622 43524 or +1 (555) 0192"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2.5 text-white focus:border-[#C7A45A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Primary Area of Discussion</label>
                    <select
                      value={serviceInterested}
                      onChange={(e) => setServiceInterested(e.target.value)}
                      className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2.5 text-white focus:border-[#C7A45A]"
                    >
                      <option value="Strategy & Growth Advisory">01. Strategy & Growth Architecture</option>
                      <option value="Creativity & Brand Repositioning">02. Creativity & Brand Repositioning</option>
                      <option value="Digital Transformation & Automation">03. Systems Transformation & AI Automation</option>
                      <option value="International Market Expansion">04. International Market Expansion (India &rarr; Global)</option>
                      <option value="General Executive Briefing">05. General Executive Briefing</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Strategic Objective / Agenda Notes</label>
                    <textarea
                      rows={3}
                      placeholder="Outline current business challenges, bottlenecks, or expansion targets..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full bg-[#08090C] border border-[#303744] rounded-lg px-3 py-2.5 text-white focus:border-[#C7A45A]"
                    />
                  </div>
                </div>

                {/* 4. Session type & fee */}
                <div className="space-y-4 pt-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
                    <CreditCard size={14} className="text-[#C7A45A]" />
                    <span>04. Choose Session Type & Fee</span>
                  </div>
                  <p className="text-[11px] text-slate-400 -mt-2">
                    {isIndia
                      ? 'Fees are in Indian rupees plus 18% GST.'
                      : 'Clients outside India pay in US dollars. No GST applies.'}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(Object.keys(CONSULTATION_FEES) as SessionType[]).map((key) => {
                      const info = CONSULTATION_FEES[key];
                      const active = sessionType === key;
                      return (
                        <button
                          type="button"
                          key={key}
                          onClick={() => setSessionType(key)}
                          className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                            active
                              ? 'border-[#C7A45A] bg-[#081D3A]'
                              : 'border-[#303744] bg-[#08090C] hover:border-[#C7A45A]/50'
                          }`}
                        >
                          <div className="text-white font-semibold text-sm">{info.label}</div>
                          <div className="text-slate-400 mt-1 leading-relaxed">{info.blurb}</div>
                          <div className="mt-3 text-[#C7A45A] font-mono font-bold text-base">
                            {isIndia ? inr(info.baseINR) : usd(info.baseUSD)}{' '}
                            <span className="text-slate-400 text-[11px] font-normal">{isIndia ? '+ 18% GST' : 'USD · no GST'}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-4 bg-[#08090C] border border-[#303744] rounded-lg font-mono space-y-1.5">
                    <div className="flex justify-between text-slate-400">
                      <span>Consultation fee</span>
                      <span className="text-white">{money(baseFee)}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>{isIndia ? 'GST (18%)' : 'GST'}</span>
                      <span className="text-white">{isIndia ? money(gstFee) : 'Not applicable'}</span>
                    </div>
                    <div className="flex justify-between pt-1.5 border-t border-[#303744] text-slate-200 font-bold">
                      <span>Total payable</span>
                      <span className="text-[#C7A45A]">
                        {money(totalFee)}{isIndia ? '' : ' USD'}
                      </span>
                    </div>
                  </div>

                  {payError && (
                    <div className="p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-red-300 leading-relaxed">
                      {payError}
                    </div>
                  )}
                </div>

                <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#303744]">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <ShieldCheck size={14} className="text-[#C7A45A]" />
                    <span>Protected by mutual corporate confidentiality.</span>
                  </div>

                  <button
                    type="submit"
                    disabled={isPaying}
                    className="w-full sm:w-auto px-8 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#08090C] bg-[#C7A45A] hover:bg-[#d5b367] disabled:opacity-60 disabled:cursor-not-allowed transition-all rounded-lg shadow-md cursor-pointer inline-flex items-center justify-center gap-2"
                  >
                    {isPaying ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        Opening secure payment...
                      </>
                    ) : (
                      `Pay ${money(totalFee)} & Confirm Booking`
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Right Column: Advisory Protocol Details */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-[#171A20] border border-[#303744] rounded-2xl p-6 sm:p-8 space-y-4 text-xs text-slate-300">
                <div className="text-[#C7A45A] font-mono uppercase tracking-wider text-[11px]">
                  WHAT TO EXPECT
                </div>
                <h3 className="text-xl font-bold text-white font-heading">
                  The Discovery Protocol
                </h3>
                <p className="leading-relaxed">
                  Our discovery sessions are conducted by senior partners, not junior sales reps. 
                  We respect executive time and focus on concrete business leverage.
                </p>

                <div className="space-y-3 pt-2">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 size={15} className="text-[#C7A45A] mt-0.5 shrink-0" />
                    <span>Diagnostic assessment of current operational and market bottlenecks.</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 size={15} className="text-[#C7A45A] mt-0.5 shrink-0" />
                    <span>High-level roadmap review against The Atlas Method.</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 size={15} className="text-[#C7A45A] mt-0.5 shrink-0" />
                    <span>Direct scoping recommendations with transparent fee estimates.</span>
                  </div>
                </div>
              </div>

              {/* Office Coordinates */}
              <div className="bg-[#171A20] border border-[#303744] rounded-2xl p-6 sm:p-8 space-y-3 text-xs text-slate-400 font-mono">
                <div className="text-white font-bold flex items-center gap-1.5 font-heading text-sm">
                  <MapPin size={15} className="text-[#C7A45A]" />
                  <span>Dual Operating Presence</span>
                </div>
                <div>
                  <strong className="text-slate-300 block">India Strategic Practice:</strong>
                  Bangalore (HQ) · Chennai · Mumbai · Delhi · Pune · Kolkata
                </div>
                <div>
                  <strong className="text-slate-300 block">International Advisory:</strong>
                  New York · Houston · Dallas
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
