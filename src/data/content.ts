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
    id: 'financial-services',
    title: 'Financial Services',
    subtitle: 'Banking, insurance and fintech',
    overview: 'Advisory for organisations balancing growth, regulation and customer trust.',
    keyChallenges: ['Regulatory change', 'Legacy operating models', 'Customer expectations'],
    strategicFocus: ['Growth strategy', 'Operating model design', 'Customer experience'],
    impactExample: 'Add an example of impact in this sector.',
  },
  {
    id: 'technology',
    title: 'Technology & Services',
    subtitle: 'Software, platforms and IT services',
    overview: 'Advisory for technology businesses scaling products, teams and markets.',
    keyChallenges: ['Scaling operations', 'Positioning in crowded markets', 'Talent and capability'],
    strategicFocus: ['Go-to-market strategy', 'Brand positioning', 'Organisation design'],
    impactExample: 'Add an example of impact in this sector.',
  },
  {
    id: 'industrial',
    title: 'Industrial & Manufacturing',
    subtitle: 'Manufacturing, logistics and infrastructure',
    overview: 'Advisory for asset-heavy businesses modernising operations.',
    keyChallenges: ['Operational efficiency', 'Supply chain resilience', 'Process modernisation'],
    strategicFocus: ['Process improvement', 'Transformation roadmaps', 'Capability building'],
    impactExample: 'Add an example of impact in this sector.',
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
