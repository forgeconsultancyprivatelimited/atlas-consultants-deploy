// PLACEHOLDER PRICING - the original src/data folder was missing from the upload.
// Replace with your real packages and rates before launch.
import type { PricingPackage, RateCardItem } from '../types';

export const OFFICIAL_PRICING_PDF_PATH = '/pricing.pdf';

export const PRICING_PACKAGES: PricingPackage[] = [
  {
    id: 'pkg-foundation',
    sku: 'ATL-PKG-01',
    name: 'Foundation',
    tagline: 'A focused diagnostic and direction.',
    rateINR: 0,
    rateFormatted: 'On request',
    recommendedFor: 'Teams that need clarity before committing to a larger programme.',
    features: ['Discovery sessions', 'Diagnostic summary', 'Priority recommendations', 'Readout with leadership'],
    deliverablesCount: '4 deliverables',
  },
  {
    id: 'pkg-growth',
    sku: 'ATL-PKG-02',
    name: 'Growth',
    tagline: 'Strategy and design, end to end.',
    rateINR: 0,
    rateFormatted: 'On request',
    recommendedFor: 'Organisations ready to define and design a new direction.',
    isPopular: true,
    features: ['Everything in Foundation', 'Strategy and solution design', 'Working sessions', 'Implementation roadmap'],
    deliverablesCount: '8 deliverables',
  },
  {
    id: 'pkg-partner',
    sku: 'ATL-PKG-03',
    name: 'Partner',
    tagline: 'Ongoing advisory and delivery support.',
    rateINR: 0,
    rateFormatted: 'On request',
    recommendedFor: 'Organisations that want a long-term advisory partner.',
    features: ['Everything in Growth', 'Dedicated advisory team', 'Delivery support', 'Quarterly reviews'],
    deliverablesCount: 'Ongoing',
  },
];

export const RATE_CARD_CATEGORIES = ['All Practices', 'Strategy', 'Creativity', 'Transformation'];

export const RATE_CARD_ITEMS: RateCardItem[] = [
  { id: 1, name: 'Strategic Diagnostic', sku: 'ATL-STR-01', category: 'Strategy', rateINR: 0, rateFormatted: 'On request', summary: 'Baseline assessment and priority recommendations.' },
  { id: 2, name: 'Growth Strategy Programme', sku: 'ATL-STR-02', category: 'Strategy', rateINR: 0, rateFormatted: 'On request', summary: 'Markets, priorities and a delivery roadmap.' },
  { id: 3, name: 'Brand Identity & Positioning', sku: 'ATL-CRE-01', category: 'Creativity', rateINR: 0, rateFormatted: 'On request', summary: 'Brand platform, identity and guidelines.' },
  { id: 4, name: 'Operating Model Design', sku: 'ATL-TRF-01', category: 'Transformation', rateINR: 0, rateFormatted: 'On request', summary: 'Structure, roles and process design.' },
];
