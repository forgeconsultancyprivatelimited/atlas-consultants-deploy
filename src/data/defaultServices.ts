// Default services catalog, generated from the 100-item rate card on the pricing page.
// Timelines are left as 'To be scoped' - set real timelines and consultants in the admin catalog.
import type { ConsultingServiceItem } from '../types/crm';
import { RATE_CARD_ITEMS } from './pricingData';

export const DEFAULT_SERVICES: ConsultingServiceItem[] = RATE_CARD_ITEMS.map((item) => ({
  id: `svc-${item.sku.toLowerCase()}`,
  sku: item.sku,
  name: item.name,
  description: item.summary,
  category: item.category,
  deliverables: [item.summary],
  pricingModel: 'Fixed Project Fee',
  startingPriceINR: item.rateINR,
  startingPriceUSD: Math.round(item.rateINR / 83),
  estimatedTimeline: 'To be scoped',
  assignedConsultant: 'Unassigned',
  isActive: true,
}));
