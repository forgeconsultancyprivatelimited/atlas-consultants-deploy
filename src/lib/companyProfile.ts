// Single source of truth for the details printed on Atlas Consultants invoices.
// Edit here to change the invoice letterhead, bank details and payment conditions.

export const COMPANY_PROFILE = {
  brandName: 'Atlas Consultants',
  unitOf: 'A Unit of Treton Groups and Ventures Private Limited',
  legalName: 'Treton Groups and Ventures Private Limited – Branch Office',
  addressLines: [
    '3rd Floor, A Wing, No. 1, Carlton Towers,',
    'HAL Old Airport Rd, HAL 2nd Stage, Kodihalli,',
    'Bengaluru, Karnataka – 560008',
  ],
  gstin: '29AOEPP3518E1ZY',
  /** GST state code of the supplier (29 = Karnataka). Same-state buyers get CGST + SGST, others IGST. */
  gstStateCode: '29',
  signatory: { forLine: 'For Atlas Consultants', entity: 'Treton Groups and Ventures Private Limited', name: 'Sarvesh Jeevan', title: 'CEO' },
} as const;

/** Set to true to print the company and client GSTIN on invoices. Currently hidden by request. */
export const SHOW_GSTIN_ON_INVOICES = false;

export const BANK_DETAILS = {
  accountHolder: 'SARVESH JEEVAN',
  accountNumber: '45188297616',
  ifsc: 'SBIN0020280',
  bank: 'State Bank of India',
} as const;

export const PAYMENT_INTRO =
  'All payments shall be made in accordance with the payment schedule specified in the applicable quotation, proposal, Statement of Work (“SOW”), or invoice issued by Treton Group and Ventures Private Limited, operating under the brand Atlas Consultants.';

export const PAYMENT_REFERENCE_NOTE =
  'The Client shall share the transaction reference / UTR number with Atlas after completing the payment for payment reconciliation.';

export const PAYMENT_CONDITIONS: string[] = [
  'Applicable GST and statutory taxes shall be charged additionally unless expressly stated otherwise in the relevant quotation or invoice.',
  'Any advance or retainer specified in the applicable quotation/SOW shall be payable before commencement of the relevant Services.',
  'Monthly retainers, where applicable, shall be paid in advance for the relevant service period.',
  'Payment shall be considered received only upon successful credit of the applicable amount into the designated bank account.',
  'Bank charges, transfer charges, payment gateway charges or other transaction costs, where applicable, shall be borne by the Client.',
  'Any withholding tax/TDS deducted by the Client shall be handled in accordance with applicable Indian tax laws, and the Client shall provide the relevant TDS certificate/documentation to Atlas within the applicable statutory timeline.',
  'The Client shall not adjust, set off, withhold or deduct any amount from an invoice except where required by applicable law or expressly agreed in writing.',
  'Failure to make payment within the agreed payment period may result in suspension of Services, withholding of deliverables, and/or other remedies available under the Agreement.',
  'Payment of an invoice constitutes acceptance of the corresponding commercial terms and shall not alter the scope of Services unless agreed in writing.',
  'No cash payments shall be accepted unless expressly authorised in writing by Treton Group and Ventures Private Limited.',
];
