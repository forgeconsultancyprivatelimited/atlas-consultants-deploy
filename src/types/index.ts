export type PageId =
  | 'home'
  | 'about'
  | 'services'
  | 'capabilities'
  | 'industries'
  | 'portfolio'
  | 'approach'
  | 'insights'
  | 'pricing'
  | 'booking'
  | 'contact'
  | 'privacy'
  | 'terms';

export interface NavItem {
  id: PageId;
  label: string;
}

export interface PackageScopeService {
  name: string;
  sku: string;
  description: string;
}

export interface PackageScopeBlock {
  scope: string;
  chooseOne?: boolean;
  services: PackageScopeService[];
}

export interface PricingPackage {
  id: string;
  sku: string;
  name: string;
  tagline: string;
  /** Month 1 Foundation Sprint fee, excluding GST */
  rateINR: number;
  rateFormatted: string;
  /** Month 2 onwards monthly retainer range, e.g. "₹1,22,500 – ₹1,75,000" */
  monthTwoRange?: string;
  monthTwoNote?: string;
  recommendedFor: string;
  isPopular?: boolean;
  features: string[];
  monthOneScope?: PackageScopeBlock[];
  monthlyScope?: string[];
  deliverablesCount: string;
}

export interface RateCardItem {
  id: number;
  name: string;
  sku: string;
  category: string;
  rateINR: number;
  rateFormatted: string;
  summary: string;
  /** Which packages include this service, or "Add-on only" */
  includedIn?: string;
}

export interface CapabilityPillar {
  id: string;
  number: string;
  title: string;
  tagline: string;
  headline: string;
  description: string;
  image: string;
  services: {
    name: string;
    description: string;
    outcomes: string[];
  }[];
}

export interface MethodStage {
  number: string;
  name: string;
  summary: string;
  description: string;
  keyActivities: string[];
  deliverable: string;
}

export interface CaseStudy {
  id: string;
  title: string;
  client: string;
  industry: string;
  challenge: string;
  approach: string;
  delivered: string[];
  metricHeadline: string;
  metricContext: string;
}

export interface IndustrySector {
  id: string;
  title: string;
  subtitle: string;
  overview: string;
  keyChallenges: string[];
  strategicFocus: string[];
  impactExample: string;
}

export interface InsightArticle {
  id: string;
  title: string;
  category: 'Strategy' | 'Creativity' | 'Transformation' | 'Perspective';
  readTime: string;
  publishedDate: string;
  summary: string;
  fullContent: string[];
  keyTakeaway: string;
}

export interface ContactFormData {
  fullName: string;
  businessEmail: string;
  companyName: string;
  phoneNumber: string;
  areaOfInterest: string;
  description: string;
  timeline: string;
}
