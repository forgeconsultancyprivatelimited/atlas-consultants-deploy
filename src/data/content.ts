// PLACEHOLDER CONTENT - the original src/data folder was missing from the upload.
// Replace the text below with your real copy. Structure matches src/types/index.ts.
import type {
  CapabilityPillar,
  MethodStage,
  CaseStudy,
  IndustrySector,
  InsightArticle,
} from '../types';
import strategyImg from '../assets/images/strategy_monolith_structure_1793714077896.jpg';
import creativityImg from '../assets/images/creativity_dimensional_form_1793714078964.jpg';
import transformationImg from '../assets/images/transformation_kinetic_system_1793714078974.jpg';

export const BRAND_INFO = {
  palette: [
    { name: 'Atlas Black', hex: '#08090C', ratio: '40%', role: 'Primary dark background' },
    { name: 'Atlas Navy', hex: '#081D3A', ratio: '25%', role: 'Secondary dark surfaces' },
    { name: 'Atlas Blue', hex: '#123B73', ratio: '10%', role: 'Active states and highlights' },
    { name: 'Slate', hex: '#171A20', ratio: '15%', role: 'Cards and panels' },
    { name: 'Border Slate', hex: '#303744', ratio: '5%', role: 'Hairlines and borders' },
    { name: 'Atlas Gold', hex: '#C7A45A', ratio: '3-5%', role: 'Selective accent only' },
    { name: 'White', hex: '#FFFFFF', ratio: '5%', role: 'Headlines and key text' },
  ],
};

export const PILLARS: CapabilityPillar[] = [
  {
    id: 'strategy',
    number: '01',
    title: 'Strategy',
    tagline: 'Direction before motion',
    headline: 'Clear direction for complex decisions',
    description:
      'We help leadership teams define where to play, how to win, and what to do first, grounded in the realities of the business.',
    image: strategyImg,
    services: [
      {
        name: 'Corporate & Growth Strategy',
        description: 'Define priorities, markets and the plan to reach them.',
        outcomes: ['A focused strategic agenda', 'Clear priorities and trade-offs', 'A roadmap the team can execute'],
      },
      {
        name: 'Market & Competitive Assessment',
        description: 'Understand your position, competitors and opportunities.',
        outcomes: ['Evidence-based market view', 'Defined opportunity areas'],
      },
    ],
  },
  {
    id: 'creativity',
    number: '02',
    title: 'Creativity',
    tagline: 'Identity that carries weight',
    headline: 'Brand and experience with intent',
    description:
      'We shape brand, communication and experience so that what a business stands for is visible in everything it does.',
    image: creativityImg,
    services: [
      {
        name: 'Brand Identity & Positioning',
        description: 'A distinctive identity and clear positioning.',
        outcomes: ['Brand platform and guidelines', 'Consistent visual language'],
      },
      {
        name: 'Experience & Communication Design',
        description: 'Websites, collateral and communication that reflect the brand.',
        outcomes: ['Coherent customer touchpoints', 'Stronger, clearer messaging'],
      },
    ],
  },
  {
    id: 'transformation',
    number: '03',
    title: 'Transformation',
    tagline: 'Change that lasts',
    headline: 'Turning plans into operating reality',
    description:
      'We support organisations through operating model change, process improvement and capability building.',
    image: transformationImg,
    services: [
      {
        name: 'Operating Model & Process Design',
        description: 'Structures and processes that match the strategy.',
        outcomes: ['Defined roles and ownership', 'Simpler, faster processes'],
      },
      {
        name: 'Change & Capability Building',
        description: 'Support teams to adopt and sustain new ways of working.',
        outcomes: ['Higher adoption', 'Sustained operational improvement'],
      },
    ],
  },
];

export const ATLAS_METHOD: MethodStage[] = [
  {
    number: '01',
    name: 'Diagnose',
    summary: 'Understand the real starting point.',
    description: 'We study the business, its market and its constraints to establish a shared, factual baseline.',
    keyActivities: ['Stakeholder interviews', 'Data and document review', 'Baseline assessment'],
    deliverable: 'Diagnostic summary',
  },
  {
    number: '02',
    name: 'Define',
    summary: 'Agree on what matters most.',
    description: 'We turn findings into clear choices, priorities and success measures.',
    keyActivities: ['Option framing', 'Priority setting', 'Success criteria'],
    deliverable: 'Strategic brief',
  },
  {
    number: '03',
    name: 'Design',
    summary: 'Shape the solution.',
    description: 'We design the strategy, brand, or operating model in detail, with your team.',
    keyActivities: ['Solution design', 'Working sessions', 'Prototype and review'],
    deliverable: 'Solution blueprint',
  },
  {
    number: '04',
    name: 'Deliver',
    summary: 'Put the plan into motion.',
    description: 'We support implementation, track progress and remove blockers.',
    keyActivities: ['Implementation planning', 'Governance and tracking', 'Hands-on support'],
    deliverable: 'Implementation plan',
  },
  {
    number: '05',
    name: 'Sustain',
    summary: 'Make the change stick.',
    description: 'We help embed new habits, measure results and hand over with confidence.',
    keyActivities: ['Capability transfer', 'Results review', 'Handover'],
    deliverable: 'Handover and review report',
  },
];

// NOTE: placeholder entry only. Replace with real, verified engagements, or remove the section.
export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'sample-engagement',
    title: 'Sample engagement (replace with your own)',
    client: 'Client name',
    industry: 'Industry',
    challenge: 'Describe the client challenge here.',
    approach: 'Describe the approach your team took here.',
    delivered: ['Workstream one', 'Workstream two', 'Workstream three'],
    metricHeadline: 'Add a verified outcome',
    metricContext: 'Add context for the outcome.',
  },
];

export const INDUSTRIES: IndustrySector[] = [
  {
    id: "financial-services",
    title: "Financial Services & Fintech",
    subtitle: "Banking, insurance, NBFCs and fintech",
    overview: "Advisory for institutions balancing growth, regulation and customer trust in a fast-changing financial landscape.",
    keyChallenges: ["Regulatory change", "Legacy operating models", "Customer expectations"],
    strategicFocus: ["Growth strategy", "Operating model design", "Customer experience"],
    impactExample: "A mid-sized lender unified fragmented onboarding journeys and re-sequenced its product lineup. Time from application to disbursal fell, and leadership gained one weekly view of pipeline, conversion and collections.",
  },
  {
    id: "technology",
    title: "Technology, SaaS & IT Services",
    subtitle: "Software, platforms and IT services",
    overview: "Advisory for technology businesses scaling products, teams and markets without losing focus.",
    keyChallenges: ["Scaling operations", "Positioning in crowded markets", "Talent and capability"],
    strategicFocus: ["Go-to-market strategy", "Brand positioning", "Organisation design"],
    impactExample: "A B2B SaaS company sharpened its positioning and rebuilt its pricing tiers around its strongest buyer segment. Sales conversations became shorter, and the team moved from ad-hoc selling to a repeatable pipeline.",
  },
  {
    id: "industrial",
    title: "Industrial & Manufacturing",
    subtitle: "Manufacturing, engineering and infrastructure",
    overview: "Advisory for asset-heavy businesses modernising operations and building a stronger market voice.",
    keyChallenges: ["Operational efficiency", "Supply chain resilience", "Process modernisation"],
    strategicFocus: ["Process improvement", "Transformation roadmaps", "Capability building"],
    impactExample: "A component manufacturer documented its plant processes into standard operating procedures and introduced a monthly KPI review. Rework dropped, hand-offs between shifts became clearer, and management finally had one trusted performance view.",
  },
  {
    id: "healthcare",
    title: "Healthcare, Pharma & Life Sciences",
    subtitle: "Hospitals, clinics, diagnostics and pharma",
    overview: "Advisory for healthcare organisations improving patient experience, access and operational discipline.",
    keyChallenges: ["Patient experience and trust", "Fragmented systems and records", "Compliance and quality standards"],
    strategicFocus: ["Service line strategy", "Digital front door", "Operations audit"],
    impactExample: "A multi-clinic group redesigned its appointment and follow-up journey and launched a clear digital presence. Missed appointments reduced, and each clinic started reporting on the same simple set of measures.",
  },
  {
    id: "retail-ecommerce",
    title: "Retail, E-Commerce & D2C",
    subtitle: "Retail chains, online stores and direct-to-consumer brands",
    overview: "Advisory for brands that need to grow online and offline demand while protecting margin.",
    keyChallenges: ["Rising customer acquisition costs", "Low repeat purchase", "Catalogue and channel complexity"],
    strategicFocus: ["Performance marketing", "Conversion and checkout optimisation", "Brand and positioning"],
    impactExample: "A D2C brand rebuilt its storefront checkout, reorganised its catalogue and rebalanced paid spend toward its best-converting channels. Cart abandonment eased, repeat purchases grew, and marketing spend became easier to justify.",
  },
  {
    id: "real-estate",
    title: "Real Estate & Construction",
    subtitle: "Developers, brokers and construction firms",
    overview: "Advisory for property businesses building trust, shortening sales cycles and tightening project delivery.",
    keyChallenges: ["Long sales cycles", "Cost and schedule overruns", "Brand credibility with buyers"],
    strategicFocus: ["Brand and sales collateral", "Lead management systems", "Project governance"],
    impactExample: "A residential developer introduced a lead-tracking system, refreshed its brand collateral and set up a fortnightly project review. Site enquiries were followed up faster, and delays became visible weeks earlier.",
  },
  {
    id: "education",
    title: "Education & EdTech",
    subtitle: "Institutions, training providers and learning platforms",
    overview: "Advisory for education providers growing enrolment and delivering a modern learning experience.",
    keyChallenges: ["Enrolment and retention", "Fragmented digital tools", "Differentiation among peers"],
    strategicFocus: ["Programme positioning", "Learning platform strategy", "Admissions funnel"],
    impactExample: "A training institute restructured its programme catalogue, built a clearer admissions funnel and moved its operations onto one platform. Enquiry follow-up became consistent, and staff spent less time on manual coordination.",
  },
  {
    id: "hospitality",
    title: "Hospitality, Travel & Tourism",
    subtitle: "Hotels, restaurants, travel and experiences",
    overview: "Advisory for hospitality brands competing on experience, reputation and direct bookings.",
    keyChallenges: ["Dependence on aggregators", "Seasonal demand swings", "Service consistency"],
    strategicFocus: ["Direct booking strategy", "Brand experience design", "Revenue management"],
    impactExample: "A boutique hotel group launched a direct-booking website, tightened its offer pricing across seasons and standardised guest-service routines. Reliance on third-party platforms eased and review scores became more consistent.",
  },
  {
    id: "automotive",
    title: "Automotive & Mobility",
    subtitle: "Dealerships, aftermarket, EV and detailing brands",
    overview: "Advisory for automotive and mobility businesses building premium brands and dependable service operations.",
    keyChallenges: ["Price-led competition", "Service quality at scale", "Digital discovery by buyers"],
    strategicFocus: ["Premium brand positioning", "Service operations design", "Lead generation and CRM"],
    impactExample: "An automotive care brand defined its premium positioning, documented its service workflow and introduced a CRM with follow-up reminders. Customer return visits increased and pricing conversations moved from discounts to value.",
  },
  {
    id: "logistics",
    title: "Logistics & Supply Chain",
    subtitle: "Freight, warehousing, delivery and distribution",
    overview: "Advisory for logistics operators improving reliability, visibility and unit economics.",
    keyChallenges: ["Thin margins", "Poor shipment visibility", "Vendor and fleet coordination"],
    strategicFocus: ["Process automation", "Vendor management systems", "Operations dashboards"],
    impactExample: "A regional distributor mapped its dispatch workflow, introduced live tracking dashboards and formalised vendor scorecards. Delivery delays were easier to trace, and customer queries fell as status updates became proactive.",
  },
  {
    id: "energy",
    title: "Energy, Utilities & Sustainability",
    subtitle: "Power, renewables, utilities and cleantech",
    overview: "Advisory for energy and sustainability businesses navigating policy, capital needs and rapid growth.",
    keyChallenges: ["Capital intensity", "Policy and regulatory shifts", "Project execution risk"],
    strategicFocus: ["Business model development", "Fundraising support", "Project delivery governance"],
    impactExample: "A renewable-energy developer built an investor-ready financial model, structured its project pipeline and set up stage-gate reviews. Conversations with funders became more focused and delivery risks were flagged earlier.",
  },
  {
    id: "media-creative",
    title: "Media, Entertainment & Creative",
    subtitle: "Studios, agencies, publishers and creators",
    overview: "Advisory for creative businesses turning talent and audience into sustainable revenue.",
    keyChallenges: ["Irregular revenue", "Audience and platform shifts", "Scaling creative quality"],
    strategicFocus: ["Brand and audience strategy", "Monetisation models", "Production workflow design"],
    impactExample: "A content studio defined its core offerings, packaged them into retainers and standardised its production workflow. Revenue became more predictable and delivery no longer depended on a few key individuals.",
  },
  {
    id: "fmcg",
    title: "FMCG & Consumer Brands",
    subtitle: "Packaged goods, food and consumer products",
    overview: "Advisory for consumer brands building shelf presence, distribution strength and loyal customers.",
    keyChallenges: ["Distribution reach", "Brand differentiation", "Margin pressure"],
    strategicFocus: ["Brand identity and packaging", "Channel strategy", "Pricing and profitability"],
    impactExample: "A packaged-food brand refreshed its identity and packaging, rationalised its product range and reorganised distributor terms. Stock turnover improved and the brand stood out clearly on shelf and online.",
  },
  {
    id: "professional-services",
    title: "Professional & Business Services",
    subtitle: "Consultancies, law, accounting and agencies",
    overview: "Advisory for service firms winning better clients and running a more scalable practice.",
    keyChallenges: ["Reliance on referrals", "Unclear service offering", "Partner and utilisation management"],
    strategicFocus: ["Positioning and thought leadership", "Pricing and packaging", "Practice operations"],
    impactExample: "A professional-services firm clarified its flagship offerings, introduced fixed-scope packages and built a steady content engine. Inbound enquiries became more qualified and partner time shifted toward higher-value work.",
  },
  {
    id: "agriculture-food",
    title: "Agriculture & Food Processing",
    subtitle: "Agri-businesses, farm networks and food processing",
    overview: "Advisory for agri-businesses modernising supply, quality and market access.",
    keyChallenges: ["Fragmented supply base", "Quality and traceability", "Access to premium markets"],
    strategicFocus: ["Value chain strategy", "Brand and market entry", "Process standardisation"],
    impactExample: "A food-processing business standardised quality checks, built a traceable supplier network and launched a branded line for urban markets. Rejections fell and the company gained access to higher-margin buyers.",
  },
  {
    id: "public-nonprofit",
    title: "Government, Public Sector & Non-profit",
    subtitle: "Public bodies, social enterprises and foundations",
    overview: "Advisory for mission-led organisations that need clear strategy, credible reporting and efficient delivery.",
    keyChallenges: ["Funding sustainability", "Impact measurement", "Stakeholder coordination"],
    strategicFocus: ["Strategy and theory of change", "Reporting and dashboards", "Programme operations"],
    impactExample: "A foundation clarified its programme priorities, introduced an outcomes dashboard and streamlined grant reporting. Donor conversations became simpler and field teams spent less time on paperwork.",
  },
];

export const PHILOSOPHIES = [
  { number: '01', title: 'Clarity first', description: 'Complex problems deserve simple, honest framing.' },
  { number: '02', title: 'Evidence over opinion', description: 'We ground recommendations in facts and data.' },
  { number: '03', title: 'Work alongside you', description: 'We build with your team, not around it.' },
  { number: '04', title: 'Built to last', description: 'We aim for change that holds after we leave.' },
  { number: '05', title: 'Integrity always', description: 'We say what we see, with respect and discretion.' },
];

export const INSIGHTS: InsightArticle[] = [
  {
    id: 'sample-insight-1',
    title: 'Sample insight: add your first article',
    category: 'Strategy',
    readTime: '4 min read',
    publishedDate: 'December 2026',
    summary: 'Replace this with a short summary of your article.',
    fullContent: ['Replace this paragraph with the full article text.', 'Add further paragraphs as needed.'],
    keyTakeaway: 'Add the key takeaway for readers.',
  },
  {
    id: 'sample-insight-2',
    title: 'Sample insight: add your second article',
    category: 'Perspective',
    readTime: '3 min read',
    publishedDate: 'December 2026',
    summary: 'Replace this with a short summary of your article.',
    fullContent: ['Replace this paragraph with the full article text.'],
    keyTakeaway: 'Add the key takeaway for readers.',
  },
];
