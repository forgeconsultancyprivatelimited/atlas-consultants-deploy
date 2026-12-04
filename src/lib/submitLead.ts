// Sends a website enquiry/booking to the server so the business actually receives it.
// Failures are swallowed on purpose: the visitor's confirmation must not depend on the network.
export async function submitLeadToServer(payload: {
  companyName?: string;
  contactPerson: string;
  email: string;
  phone?: string;
  country?: string;
  industry?: string;
  interestedService?: string;
  estimatedDealValue?: number;
  currency?: string;
  notes?: string;
}): Promise<void> {
  try {
    await fetch('/api/public/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.error('Could not send enquiry to server:', err);
  }
}
