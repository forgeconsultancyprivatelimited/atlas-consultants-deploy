// PLACEHOLDER SERVICES CATALOG - the original src/data folder was missing from the upload.
// Edit real services and prices in the admin catalog after launch, or replace these defaults.
import type { ConsultingServiceItem } from '../types/crm';

export const DEFAULT_SERVICES: ConsultingServiceItem[] = [
  {
    id: 'svc-diagnostic',
    sku: 'ATL-STR-01',
    name: 'Strategic Diagnostic',
    description: 'Baseline assessment and priority recommendations.',
    category: 'Strategy',
    deliverables: ['Diagnostic summary', 'Priority recommendations'],
    pricingModel: 'Fixed Project Fee',
    startingPriceINR: 0,
    startingPriceUSD: 0,
    estimatedTimeline: '2-3 weeks',
    assignedConsultant: 'Unassigned',
    isActive: true,
  },
  {
    id: 'svc-brand',
    sku: 'ATL-CRE-01',
    name: 'Brand Identity & Positioning',
    description: 'Brand platform, identity and guidelines.',
    category: 'Creativity',
    deliverables: ['Brand platform', 'Identity guidelines'],
    pricingModel: 'Fixed Project Fee',
    startingPriceINR: 0,
    startingPriceUSD: 0,
    estimatedTimeline: '4-6 weeks',
    assignedConsultant: 'Unassigned',
    isActive: true,
  },
  {
    id: 'svc-operating-model',
    sku: 'ATL-TRF-01',
    name: 'Operating Model Design',
    description: 'Structure, roles and process design.',
    category: 'Transformation',
    deliverables: ['Operating model blueprint', 'Implementation plan'],
    pricingModel: 'Milestone-Based',
    startingPriceINR: 0,
    startingPriceUSD: 0,
    estimatedTimeline: '6-10 weeks',
    assignedConsultant: 'Unassigned',
    isActive: true,
  },
];
