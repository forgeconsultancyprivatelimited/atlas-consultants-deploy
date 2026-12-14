// UPI is only offered for payments below this amount (INR). Larger payments use cards, net banking or bank transfer.
export const UPI_LIMIT_INR = 100000;

/** Extra Razorpay Checkout options. Hides UPI when the amount (in paise) is ₹1,00,000 or more. */
export function razorpayMethodOptions(amountMinorUnits: number, currency: string = 'INR'): Record<string, unknown> {
  if (currency === 'INR' && Number(amountMinorUnits) >= UPI_LIMIT_INR * 100) {
    return { config: { display: { hide: [{ method: 'upi' }] } } };
  }
  return {};
}

export function upiAllowed(amountINR: number): boolean {
  return Number(amountINR) < UPI_LIMIT_INR;
}
