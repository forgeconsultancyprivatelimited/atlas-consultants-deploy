// Default services catalog: the 10 core practices, generated from the 100-item rate card
// on the pricing page. Starting price = lowest rate in that practice; deliverables = its
// first services. Set real timelines and consultants in the admin catalog.
import type { ConsultingServiceItem } from '../types/crm';
import { RATE_CARD_ITEMS, RATE_CARD_CATEGORIES } from './pricingData';

export const DEFAULT_SERVICES: ConsultingServiceItem[] = RATE_CARD_CATEGORIES
  .filter((category) => category !== 'All Practices')
  .map((category, index) => {
    const items = RATE_CARD_ITEMS.filter((item) => item.category === category);
    const startingPriceINR = Math.min(...items.map((item) => item.rateINR));
    return {
      id: `svc-practice-${index + 1}`,
      sku: items[0].sku.replace(/-\d+$/, '-000'),
      name: category,
      description: `${items.length} service items including ${items
        .slice(0, 3)
        .map((item) => item.name)
        .join(', ')}.`,
      category,
      deliverables: items.slice(0, 4).map((item) => item.name),
      pricingModel: 'Fixed Project Fee',
      startingPriceINR,
      startingPriceUSD: Math.round(startingPriceINR / 83),
      estimatedTimeline: 'To be scoped',
      assignedConsultant: 'Unassigned',
      isActive: true,
    };
  });
