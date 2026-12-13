// Pricing data from the Atlas Consultants "Service Packages & Scope of Work" PDF and the service descriptions spreadsheet.
// All fees are exclusive of GST. Month 1 = Foundation Sprint; Month 2 onwards = monthly retainer within the range shown.
import type { PricingPackage, RateCardItem } from '../types';

export const OFFICIAL_PRICING_PDF_PATH = '/pricing.pdf';

export const PRICING_PACKAGES: PricingPackage[] = [
  {
    id: "pkg-starter",
    sku: "FC-ENT-001",
    name: "STARTER",
    tagline: "Strategic Foundation & Diagnostics",
    rateINR: 350000,
    rateFormatted: "₹3,50,000",
    monthTwoRange: "₹1,22,500 – ₹1,75,000",
    monthTwoNote: "per month",
    recommendedFor: "Emerging enterprises & scale-ups seeking clarity, diagnostic direction, and brand foundation.",
    features: [
      "Comprehensive Business Diagnostic & Opportunity Audit",
      "Core Brand Positioning & Value Proposition Architecture",
      "Target Market Entry & Customer Journey Blueprint",
      "High-Conversion Digital Web Presence or Landing Platform",
      "Basic Workflow Streamlining & Operational SOP Roadmap"
    ],
    monthOneScope: [
      {
        "scope": "Comprehensive Business Diagnostic & Opportunity Audit",
        "chooseOne": false,
        "services": [
          {
            "name": "Operations Audits",
            "sku": "FC-OPS-003",
            "description": "Review of processes, costs, team and systems to find inefficiencies and prioritize fixes."
          },
          {
            "name": "Competitor Analysis",
            "sku": "FC-STR-006",
            "description": "Detailed assessment of competitors, market positioning, strengths, weaknesses, and growth opportunities."
          }
        ]
      },
      {
        "scope": "Core Brand Positioning & Value Proposition Architecture",
        "chooseOne": false,
        "services": [
          {
            "name": "Brand Positioning",
            "sku": "FC-BRD-004",
            "description": "Defining how a brand is perceived in the marketplace relative to competitors."
          }
        ]
      },
      {
        "scope": "Target Market Entry & Customer Journey Blueprint",
        "chooseOne": false,
        "services": [
          {
            "name": "Market Entry Strategy",
            "sku": "FC-STR-002",
            "description": "Research, planning, and execution support for entering new geographic, industry, or customer markets."
          }
        ]
      },
      {
        "scope": "High-Conversion Digital Web Presence or Landing Platform",
        "chooseOne": true,
        "services": [
          {
            "name": "Landing Pages",
            "sku": "FC-WEB-003",
            "description": "High-conversion single-purpose pages built for campaigns, product launches and lead capture."
          },
          {
            "name": "Corporate Websites",
            "sku": "FC-WEB-001",
            "description": "Design and development of professional, responsive company websites that present the brand and generate enquiries."
          }
        ]
      },
      {
        "scope": "Basic Workflow Streamlining & Operational SOP Roadmap",
        "chooseOne": false,
        "services": [
          {
            "name": "Workflow Design",
            "sku": "FC-OPS-002",
            "description": "Mapping and redesigning business processes to remove bottlenecks and improve handoffs."
          },
          {
            "name": "SOP Development",
            "sku": "FC-OPS-001",
            "description": "Documentation of standard operating procedures so processes are repeatable and teams stay consistent."
          }
        ]
      }
    ],
    monthlyScope: [
      "Bi-weekly strategic partner review & advisory calls (2 per month)",
      "Landing page updates and light conversion optimization",
      "Social media marketing: content calendar and about 8–10 posts a month",
      "1–2 new SOPs documented and rolled out each month",
      "Monthly KPI snapshot and competitor watch update"
    ],
    deliverablesCount: "Core Strategic Sprint",
  },
  {
    id: "pkg-growth",
    sku: "FC-ENT-002",
    name: "GROWTH",
    tagline: "Commercial Realignment & Performance Engine",
    rateINR: 500000,
    rateFormatted: "₹5,00,000",
    monthTwoRange: "₹1,75,000 – ₹2,50,000",
    monthTwoNote: "per month",
    recommendedFor: "Established businesses expanding market share, scaling operations, and modernizing channels.",
    isPopular: true,
    features: [
      "Full Commercial & Revenue Optimization Architecture",
      "Complete Brand Identity Overhaul & Guidelines System",
      "Multi-channel Performance Marketing & Funnel Build",
      "Modern E-Commerce or Custom Digital Platform Build",
      "Operations Audit & KPI Governance Framework",
      "Cash Flow & Budgeting System Modernization"
    ],
    monthOneScope: [
      {
        "scope": "Full Commercial & Revenue Optimization Architecture",
        "chooseOne": false,
        "services": [
          {
            "name": "Revenue Optimization",
            "sku": "FC-STR-004",
            "description": "Analysis and implementation of strategies to increase sales, customer value, and revenue generation."
          },
          {
            "name": "Business Growth Strategy",
            "sku": "FC-STR-001",
            "description": "Comprehensive strategic planning to identify growth opportunities, revenue expansion channels, and long-term business scalability."
          }
        ]
      },
      {
        "scope": "Complete Brand Identity Overhaul & Guidelines System",
        "chooseOne": false,
        "services": [
          {
            "name": "Brand Identity Development",
            "sku": "FC-BRD-001",
            "description": "Creation of a complete visual and strategic brand identity aligned with business goals."
          },
          {
            "name": "Brand Guidelines",
            "sku": "FC-BRD-003",
            "description": "Development of comprehensive brand standards covering visual, verbal, and communication elements."
          }
        ]
      },
      {
        "scope": "Multi-channel Performance Marketing & Funnel Build",
        "chooseOne": false,
        "services": [
          {
            "name": "Performance Marketing",
            "sku": "FC-MKT-003",
            "description": "Data-driven marketing campaigns focused on measurable business outcomes and ROI."
          },
          {
            "name": "Sales Funnel Creation",
            "sku": "FC-ECM-008",
            "description": "Design and build of end-to-end funnels from lead capture to purchase, with automation and tracking."
          }
        ]
      },
      {
        "scope": "Modern E-Commerce or Custom Digital Platform Build",
        "chooseOne": true,
        "services": [
          {
            "name": "E-Commerce Websites",
            "sku": "FC-WEB-002",
            "description": "Custom online stores with catalog, cart, payments and order management built for conversion."
          },
          {
            "name": "Shopify Development",
            "sku": "FC-ECM-001",
            "description": "Shopify store setup, theme customization, app integration and launch."
          }
        ]
      },
      {
        "scope": "Operations Audit & KPI Governance Framework",
        "chooseOne": false,
        "services": [
          {
            "name": "Operations Audits",
            "sku": "FC-OPS-003",
            "description": "Review of processes, costs, team and systems to find inefficiencies and prioritize fixes."
          },
          {
            "name": "KPI Frameworks",
            "sku": "FC-OPS-004",
            "description": "Definition of metrics, targets and reporting cadence aligned to business goals."
          }
        ]
      },
      {
        "scope": "Cash Flow & Budgeting System Modernization",
        "chooseOne": false,
        "services": [
          {
            "name": "Cash Flow Management",
            "sku": "FC-FIN-003",
            "description": "Forecasting, monitoring and optimizing cash inflows and outflows to maintain liquidity."
          },
          {
            "name": "Budgeting Systems",
            "sku": "FC-FIN-002",
            "description": "Budget structures, approval processes and tracking tools for departmental spending control."
          }
        ]
      }
    ],
    monthlyScope: [
      "Weekly executive strategy sessions with a dedicated lead (4 per month)",
      "Google Ads and Meta Ads management (ad spend billed to the client at actuals)",
      "Content marketing and email marketing",
      "Conversion and checkout optimization",
      "Monthly revenue & KPI review, and monthly cash flow and budget update",
      "Website maintenance (light)"
    ],
    deliverablesCount: "Growth Acceleration Scope",
  },
  {
    id: "pkg-professional",
    sku: "FC-ENT-003",
    name: "PROFESSIONAL",
    tagline: "Integrated Transformation & Systems Automation",
    rateINR: 600000,
    rateFormatted: "₹6,00,000",
    monthTwoRange: "₹2,10,000 – ₹3,00,000",
    monthTwoNote: "per month",
    recommendedFor: "Mid-market organizations undergoing digital transformation and operational re-architecting.",
    features: [
      "End-to-End Strategic Transformation Roadmap",
      "Architectural Brand Platform, Content & Pitch Ecosystem",
      "Custom Software / CRM / ERP Systems Architecture",
      "Native or Cross-Platform Mobile Application Scoping",
      "AI-Enabled Automated Workflow & Support Pipelines",
      "Management Information System (MIS) & Financial Dashboard",
      "Departmental Restructuring & Team Performance Matrix"
    ],
    monthOneScope: [
      {
        "scope": "End-to-End Strategic Transformation Roadmap",
        "chooseOne": false,
        "services": [
          {
            "name": "Operations Transformation",
            "sku": "FC-OPS-010",
            "description": "End-to-end redesign of the operating model, processes and systems for a step-change in efficiency."
          },
          {
            "name": "Business Growth Strategy",
            "sku": "FC-STR-001",
            "description": "Comprehensive strategic planning to identify growth opportunities, revenue expansion channels, and long-term business scalability."
          }
        ]
      },
      {
        "scope": "Architectural Brand Platform, Content & Pitch Ecosystem",
        "chooseOne": false,
        "services": [
          {
            "name": "Brand Storytelling",
            "sku": "FC-BRD-005",
            "description": "Crafting compelling narratives that strengthen brand perception and customer engagement."
          },
          {
            "name": "Pitch Deck Design",
            "sku": "FC-BRD-009",
            "description": "Development of investor, sales, and fundraising presentations with strategic storytelling."
          }
        ]
      },
      {
        "scope": "Custom Software / CRM / ERP Systems Architecture",
        "chooseOne": true,
        "services": [
          {
            "name": "ERP Solutions",
            "sku": "FC-SFT-002",
            "description": "Integrated enterprise software unifying finance, inventory, sales, HR and operations in a single system."
          },
          {
            "name": "CRM Systems",
            "sku": "FC-SFT-001",
            "description": "Custom CRM setup to manage leads, customers, sales pipelines and reporting in one place."
          }
        ]
      },
      {
        "scope": "Native or Cross-Platform Mobile Application Scoping",
        "chooseOne": true,
        "services": [
          {
            "name": "Android Apps",
            "sku": "FC-APP-001",
            "description": "Native Android application design and development, from concept to Play Store launch."
          },
          {
            "name": "iOS Apps",
            "sku": "FC-APP-002",
            "description": "Native iOS application design and development, from concept to App Store launch."
          }
        ]
      },
      {
        "scope": "AI-Enabled Automated Workflow & Support Pipelines",
        "chooseOne": false,
        "services": [
          {
            "name": "Workflow Automation",
            "sku": "FC-AI-004",
            "description": "AI-enabled automation of multi-step business workflows across tools and teams."
          },
          {
            "name": "Customer Support Automation",
            "sku": "FC-AI-002",
            "description": "AI-driven ticket handling, auto-responses and routing to reduce support workload."
          }
        ]
      },
      {
        "scope": "Management Information System (MIS) & Financial Dashboard",
        "chooseOne": false,
        "services": [
          {
            "name": "MIS Reporting",
            "sku": "FC-FIN-004",
            "description": "Management information systems delivering regular, structured reports on financial and operational performance."
          },
          {
            "name": "Financial Dashboards",
            "sku": "FC-FIN-006",
            "description": "Live dashboards for revenue, costs, margins and cash position."
          }
        ]
      },
      {
        "scope": "Departmental Restructuring & Team Performance Matrix",
        "chooseOne": false,
        "services": [
          {
            "name": "Department Structuring",
            "sku": "FC-OPS-006",
            "description": "Designing departmental structures, roles, reporting lines and responsibilities for scale."
          },
          {
            "name": "Team Performance Systems",
            "sku": "FC-OPS-007",
            "description": "Frameworks for goals, reviews, incentives and tracking of individual and team performance."
          }
        ]
      }
    ],
    monthlyScope: [
      "Weekly or bi-weekly strategy and transformation review",
      "One software module a month: CRM/ERP configuration or app wireframes",
      "One new AI automation or support flow a month",
      "Monthly MIS report and dashboard refresh",
      "Monthly team performance review and restructuring follow-up",
      "Content and pitch asset updates"
    ],
    deliverablesCount: "Deep Transformation Scope",
  },
  {
    id: "pkg-enterprise",
    sku: "FC-ENT-004",
    name: "ENTERPRISE",
    tagline: "Multi-Department Scale & Full Stack Overhaul",
    rateINR: 800000,
    rateFormatted: "₹8,00,000",
    monthTwoRange: "₹2,80,000 – ₹4,00,000",
    monthTwoNote: "per month",
    recommendedFor: "Multi-entity corporations requiring unified brand, technology infrastructure, and governance.",
    features: [
      "Holistic Corporate Strategy, M&A & Expansion Framework",
      "Full Enterprise Rebranding & Multi-Market Guidelines",
      "Full-Stack Custom SaaS or Enterprise Platform Engineering",
      "Comprehensive AI Knowledge Base & Predictive Analytics",
      "End-to-End Order-to-Cash & Supply Chain Automation",
      "Fundraising Support, Valuation Models & Investor Reporting"
    ],
    monthOneScope: [
      {
        "scope": "Holistic Corporate Strategy, M&A & Expansion Framework",
        "chooseOne": false,
        "services": [
          {
            "name": "Business Growth Strategy",
            "sku": "FC-STR-001",
            "description": "Comprehensive strategic planning to identify growth opportunities, revenue expansion channels, and long-term business scalability."
          },
          {
            "name": "Expansion Strategy",
            "sku": "FC-STR-007",
            "description": "Strategic planning for scaling operations, launching new products, or entering new territories."
          },
          {
            "name": "Strategic Finance Advisory",
            "sku": "FC-FIN-010",
            "description": "Senior advice on capital structure, financial strategy and major financial decisions."
          }
        ]
      },
      {
        "scope": "Full Enterprise Rebranding & Multi-Market Guidelines",
        "chooseOne": false,
        "services": [
          {
            "name": "Rebranding",
            "sku": "FC-BRD-006",
            "description": "Strategic redesign and repositioning of an existing brand for growth and relevance."
          },
          {
            "name": "Brand Guidelines",
            "sku": "FC-BRD-003",
            "description": "Development of comprehensive brand standards covering visual, verbal, and communication elements."
          }
        ]
      },
      {
        "scope": "Full-Stack Custom SaaS or Enterprise Platform Engineering",
        "chooseOne": true,
        "services": [
          {
            "name": "SaaS Applications",
            "sku": "FC-APP-010",
            "description": "End-to-end design and development of subscription-based software products, including multi-tenant architecture and billing."
          },
          {
            "name": "Enterprise Applications",
            "sku": "FC-SFT-010",
            "description": "Custom large-scale business applications designed around an organization's specific processes and scale."
          }
        ]
      },
      {
        "scope": "Comprehensive AI Knowledge Base & Predictive Analytics",
        "chooseOne": false,
        "services": [
          {
            "name": "AI Knowledge Bases",
            "sku": "FC-AI-008",
            "description": "Searchable AI-powered knowledge bases built on company documents and data."
          },
          {
            "name": "Predictive Analytics",
            "sku": "FC-AI-009",
            "description": "Models that forecast demand, churn, sales and other outcomes from historical data."
          }
        ]
      },
      {
        "scope": "End-to-End Order-to-Cash & Supply Chain Automation",
        "chooseOne": false,
        "services": [
          {
            "name": "Billing Software",
            "sku": "FC-SFT-005",
            "description": "Invoicing and billing systems with taxes, recurring billing, payment tracking and reports."
          },
          {
            "name": "Inventory Systems",
            "sku": "FC-SFT-004",
            "description": "Software to track stock, purchases, sales and reorder levels across one or more locations."
          },
          {
            "name": "Process Automation",
            "sku": "FC-OPS-005",
            "description": "Automating repetitive manual tasks using software tools and integrations."
          },
          {
            "name": "Procurement Optimization",
            "sku": "FC-OPS-009",
            "description": "Review and redesign of purchasing practices to cut costs and improve supplier terms."
          }
        ]
      },
      {
        "scope": "Fundraising Support, Valuation Models & Investor Reporting",
        "chooseOne": false,
        "services": [
          {
            "name": "Fundraising Support",
            "sku": "FC-FIN-009",
            "description": "Investor targeting, materials, financial models and process support for raising capital."
          },
          {
            "name": "Business Valuation Support",
            "sku": "FC-FIN-008",
            "description": "Valuation analysis and supporting documentation for fundraising, M&A or exits."
          },
          {
            "name": "Investor Reporting",
            "sku": "FC-FIN-005",
            "description": "Periodic investor updates with financials, KPIs and narrative to maintain transparency and confidence."
          }
        ]
      }
    ],
    monthlyScope: [
      "Embedded partner leadership for an agreed number of days each month",
      "Priority SLA support",
      "One platform build sprint a month",
      "AI knowledge base and model refinement",
      "Order-to-cash automation iteration and vendor management systems",
      "Monthly investor report and fundraising material updates",
      "Quarterly board-style strategy review"
    ],
    deliverablesCount: "Enterprise-Wide Architecture",
  },
  {
    id: "pkg-custom-corporate",
    sku: "FC-ENT-005",
    name: "CUSTOM CORPORATE",
    tagline: "Bespoke Multi-Horizon Advisory & Capital Restructuring",
    rateINR: 1000000,
    rateFormatted: "₹10,00,000+",
    monthTwoRange: "₹3,50,000+",
    monthTwoNote: "per month, scoped per mandate",
    recommendedFor: "Institutional clients, conglomerates, and private equity portfolio mandates.",
    features: [
      "Custom-Tailored Multi-Horizon Transformation Program",
      "Global Brand Architecture & Omnichannel Execution",
      "Complex Multi-Platform Software Ecosystems & Data Pipelines",
      "Proprietary AI Models, Predictive Intelligence & Custom Tooling",
      "Complete Organizational Turnaround & Change Management",
      "Strategic Finance, Capital Advisory & Boardroom Counsel"
    ],
    monthOneScope: [
      {
        "scope": "Custom-Tailored Multi-Horizon Transformation Program",
        "chooseOne": false,
        "services": [
          {
            "name": "Operations Transformation",
            "sku": "FC-OPS-010",
            "description": "End-to-end redesign of the operating model, processes and systems for a step-change in efficiency."
          },
          {
            "name": "Business Growth Strategy",
            "sku": "FC-STR-001",
            "description": "Comprehensive strategic planning to identify growth opportunities, revenue expansion channels, and long-term business scalability."
          },
          {
            "name": "Turnaround Consulting",
            "sku": "FC-STR-010",
            "description": "Recovery planning and execution support for underperforming businesses and divisions."
          }
        ]
      },
      {
        "scope": "Global Brand Architecture & Omnichannel Execution",
        "chooseOne": false,
        "services": [
          {
            "name": "Brand Identity Development",
            "sku": "FC-BRD-001",
            "description": "Creation of a complete visual and strategic brand identity aligned with business goals."
          },
          {
            "name": "Rebranding",
            "sku": "FC-BRD-006",
            "description": "Strategic redesign and repositioning of an existing brand for growth and relevance."
          },
          {
            "name": "Marketing Automation",
            "sku": "FC-MKT-010",
            "description": "Setup of tools and workflows that automate lead capture, nurturing, scoring and campaign follow-ups across channels."
          }
        ]
      },
      {
        "scope": "Complex Multi-Platform Software Ecosystems & Data Pipelines",
        "chooseOne": false,
        "services": [
          {
            "name": "Enterprise Applications",
            "sku": "FC-SFT-010",
            "description": "Custom large-scale business applications designed around an organization's specific processes and scale."
          },
          {
            "name": "Custom Dashboards",
            "sku": "FC-SFT-007",
            "description": "Tailored real-time dashboards that consolidate business data into clear visual insights."
          },
          {
            "name": "Workflow Systems",
            "sku": "FC-SFT-009",
            "description": "Software that digitizes approvals, task routing and business processes end to end."
          }
        ]
      },
      {
        "scope": "Proprietary AI Models, Predictive Intelligence & Custom Tooling",
        "chooseOne": false,
        "services": [
          {
            "name": "Custom AI Solutions",
            "sku": "FC-AI-010",
            "description": "Bespoke AI solutions built around a specific business problem, from scoping to deployment."
          },
          {
            "name": "Predictive Analytics",
            "sku": "FC-AI-009",
            "description": "Models that forecast demand, churn, sales and other outcomes from historical data."
          }
        ]
      },
      {
        "scope": "Complete Organizational Turnaround & Change Management",
        "chooseOne": false,
        "services": [
          {
            "name": "Turnaround Consulting",
            "sku": "FC-STR-010",
            "description": "Recovery planning and execution support for underperforming businesses and divisions."
          },
          {
            "name": "Corporate Restructuring",
            "sku": "FC-STR-009",
            "description": "Organizational redesign and operational restructuring to improve performance and efficiency."
          },
          {
            "name": "Department Structuring",
            "sku": "FC-OPS-006",
            "description": "Designing departmental structures, roles, reporting lines and responsibilities for scale."
          }
        ]
      },
      {
        "scope": "Strategic Finance, Capital Advisory & Boardroom Counsel",
        "chooseOne": false,
        "services": [
          {
            "name": "Strategic Finance Advisory",
            "sku": "FC-FIN-010",
            "description": "Senior advice on capital structure, financial strategy and major financial decisions."
          },
          {
            "name": "Fundraising Support",
            "sku": "FC-FIN-009",
            "description": "Investor targeting, materials, financial models and process support for raising capital."
          }
        ]
      }
    ],
    monthlyScope: [
      "Dedicated executive partner team and on-site immersion days",
      "Change management and organizational turnaround support",
      "Programme management across multi-platform builds",
      "Monthly steering committee and boardroom counsel"
    ],
    deliverablesCount: "Custom Institutional Mandate",
  },
];

export const RATE_CARD_CATEGORIES = ["All Practices", "Strategy", "Brand & Design", "Marketing", "Websites", "Software", "Mobile Apps", "E-Commerce", "Operations", "Finance", "AI & Automation"];

export const RATE_CARD_ITEMS: RateCardItem[] = [
  { id: 1, name: "Business Growth Strategy", sku: "FC-STR-001", category: "Strategy", rateINR: 70000, rateFormatted: "₹70,000", summary: "Comprehensive strategic planning to identify growth opportunities, revenue expansion channels, and long-term business scalability.", includedIn: "Growth, Professional, Enterprise" },
  { id: 2, name: "Market Entry Strategy", sku: "FC-STR-002", category: "Strategy", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Research, planning, and execution support for entering new geographic, industry, or customer markets.", includedIn: "Starter" },
  { id: 3, name: "Business Model Development", sku: "FC-STR-003", category: "Strategy", rateINR: 50000, rateFormatted: "₹50,000", summary: "Design and optimization of sustainable business models that improve profitability and operational efficiency.", includedIn: "Add-on only" },
  { id: 4, name: "Revenue Optimization", sku: "FC-STR-004", category: "Strategy", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Analysis and implementation of strategies to increase sales, customer value, and revenue generation.", includedIn: "Growth" },
  { id: 5, name: "Profitability Consulting", sku: "FC-STR-005", category: "Strategy", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Identification of cost-saving opportunities and profit-maximization frameworks.", includedIn: "Add-on only" },
  { id: 6, name: "Competitor Analysis", sku: "FC-STR-006", category: "Strategy", rateINR: 70000, rateFormatted: "₹70,000", summary: "Detailed assessment of competitors, market positioning, strengths, weaknesses, and growth opportunities.", includedIn: "Starter" },
  { id: 7, name: "Expansion Strategy", sku: "FC-STR-007", category: "Strategy", rateINR: 70000, rateFormatted: "₹70,000", summary: "Strategic planning for scaling operations, launching new products, or entering new territories.", includedIn: "Enterprise" },
  { id: 8, name: "Franchise Development", sku: "FC-STR-008", category: "Strategy", rateINR: 350000, rateFormatted: "₹3,50,000", summary: "End-to-end franchise business structuring, documentation, and growth planning.", includedIn: "Add-on only" },
  { id: 9, name: "Corporate Restructuring", sku: "FC-STR-009", category: "Strategy", rateINR: 50000, rateFormatted: "₹50,000", summary: "Organizational redesign and operational restructuring to improve performance and efficiency.", includedIn: "Custom Corporate" },
  { id: 10, name: "Turnaround Consulting", sku: "FC-STR-010", category: "Strategy", rateINR: 50000, rateFormatted: "₹50,000", summary: "Recovery planning and execution support for underperforming businesses and divisions.", includedIn: "Custom Corporate" },
  { id: 11, name: "Brand Identity Development", sku: "FC-BRD-001", category: "Brand & Design", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Creation of a complete visual and strategic brand identity aligned with business goals.", includedIn: "Growth, Custom Corporate" },
  { id: 12, name: "Logo Design", sku: "FC-BRD-002", category: "Brand & Design", rateINR: 30000, rateFormatted: "₹30,000", summary: "Design of professional logos tailored to business positioning and market appeal.", includedIn: "Add-on only" },
  { id: 13, name: "Brand Guidelines", sku: "FC-BRD-003", category: "Brand & Design", rateINR: 70000, rateFormatted: "₹70,000", summary: "Development of comprehensive brand standards covering visual, verbal, and communication elements.", includedIn: "Growth, Enterprise" },
  { id: 14, name: "Brand Positioning", sku: "FC-BRD-004", category: "Brand & Design", rateINR: 70000, rateFormatted: "₹70,000", summary: "Defining how a brand is perceived in the marketplace relative to competitors.", includedIn: "Starter" },
  { id: 15, name: "Brand Storytelling", sku: "FC-BRD-005", category: "Brand & Design", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Crafting compelling narratives that strengthen brand perception and customer engagement.", includedIn: "Professional" },
  { id: 16, name: "Rebranding", sku: "FC-BRD-006", category: "Brand & Design", rateINR: 215000, rateFormatted: "₹2,15,000", summary: "Strategic redesign and repositioning of an existing brand for growth and relevance.", includedIn: "Enterprise, Custom Corporate" },
  { id: 17, name: "Packaging Design", sku: "FC-BRD-007", category: "Brand & Design", rateINR: 70000, rateFormatted: "₹70,000", summary: "Creation of product packaging that enhances customer appeal and market differentiation.", includedIn: "Add-on only" },
  { id: 18, name: "Corporate Profiles", sku: "FC-BRD-008", category: "Brand & Design", rateINR: 70000, rateFormatted: "₹70,000", summary: "Design and development of professional company profiles for clients, investors, and partners.", includedIn: "Add-on only" },
  { id: 19, name: "Pitch Deck Design", sku: "FC-BRD-009", category: "Brand & Design", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Development of investor, sales, and fundraising presentations with strategic storytelling.", includedIn: "Professional" },
  { id: 20, name: "Presentation Design", sku: "FC-BRD-010", category: "Brand & Design", rateINR: 30000, rateFormatted: "₹30,000", summary: "Professional presentation design for corporate, investor, and internal communication purposes.", includedIn: "Add-on only" },
  { id: 21, name: "Social Media Marketing", sku: "FC-MKT-001", category: "Marketing", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Planning, creation, and management of social media campaigns across multiple platforms.", includedIn: "Starter" },
  { id: 22, name: "Content Marketing", sku: "FC-MKT-002", category: "Marketing", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Creation and distribution of content aimed at attracting, engaging, and converting target audiences.", includedIn: "Growth" },
  { id: 23, name: "Performance Marketing", sku: "FC-MKT-003", category: "Marketing", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Data-driven marketing campaigns focused on measurable business outcomes and ROI.", includedIn: "Growth" },
  { id: 24, name: "Google Ads Management", sku: "FC-MKT-004", category: "Marketing", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Planning, optimization, and management of Google advertising campaigns.", includedIn: "Growth" },
  { id: 25, name: "Meta Ads Management", sku: "FC-MKT-005", category: "Marketing", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Strategy, execution, and optimization of Facebook and Instagram advertising campaigns.", includedIn: "Growth" },
  { id: 26, name: "LinkedIn Marketing", sku: "FC-MKT-006", category: "Marketing", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Company page and leadership profile growth, thought-leadership content, and LinkedIn lead generation and ad campaigns for B2B audiences.", includedIn: "Add-on only" },
  { id: 27, name: "Influencer Marketing", sku: "FC-MKT-007", category: "Marketing", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Influencer identification, outreach, contracting, campaign management and performance reporting to build reach and credibility.", includedIn: "Add-on only" },
  { id: 28, name: "Video Marketing", sku: "FC-MKT-008", category: "Marketing", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Scripting, shooting, editing and distribution of brand films, product videos and short-form content across platforms.", includedIn: "Add-on only" },
  { id: 29, name: "Email Marketing", sku: "FC-MKT-009", category: "Marketing", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Strategy, design and automation of email campaigns, newsletters and drip sequences that nurture and convert leads.", includedIn: "Growth" },
  { id: 30, name: "Marketing Automation", sku: "FC-MKT-010", category: "Marketing", rateINR: 215000, rateFormatted: "₹2,15,000", summary: "Setup of tools and workflows that automate lead capture, nurturing, scoring and campaign follow-ups across channels.", includedIn: "Custom Corporate" },
  { id: 31, name: "Corporate Websites", sku: "FC-WEB-001", category: "Websites", rateINR: 70000, rateFormatted: "₹70,000", summary: "Design and development of professional, responsive company websites that present the brand and generate enquiries.", includedIn: "Starter" },
  { id: 32, name: "E-Commerce Websites", sku: "FC-WEB-002", category: "Websites", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Custom online stores with catalog, cart, payments and order management built for conversion.", includedIn: "Growth" },
  { id: 33, name: "Landing Pages", sku: "FC-WEB-003", category: "Websites", rateINR: 50000, rateFormatted: "₹50,000", summary: "High-conversion single-purpose pages built for campaigns, product launches and lead capture.", includedIn: "Starter" },
  { id: 34, name: "Portfolio Websites", sku: "FC-WEB-004", category: "Websites", rateINR: 50000, rateFormatted: "₹50,000", summary: "Showcase websites for professionals, studios and agencies to present their work and attract clients.", includedIn: "Add-on only" },
  { id: 35, name: "Booking Platforms", sku: "FC-WEB-005", category: "Websites", rateINR: 50000, rateFormatted: "₹50,000", summary: "Web platforms for scheduling, reservations and payments for appointments, services or events.", includedIn: "Add-on only" },
  { id: 36, name: "Marketplace Platforms", sku: "FC-WEB-006", category: "Websites", rateINR: 50000, rateFormatted: "₹50,000", summary: "Multi-vendor web platforms connecting buyers and sellers, with listings, payments and commission management.", includedIn: "Add-on only" },
  { id: 37, name: "SaaS Websites", sku: "FC-WEB-007", category: "Websites", rateINR: 650000, rateFormatted: "₹6,50,000", summary: "Marketing sites and product-led web experiences for SaaS companies, including pricing, onboarding and subscription flows.", includedIn: "Add-on only" },
  { id: 38, name: "Membership Platforms", sku: "FC-WEB-008", category: "Websites", rateINR: 350000, rateFormatted: "₹3,50,000", summary: "Gated-content and subscription websites with member login, tiers, payments and community features.", includedIn: "Add-on only" },
  { id: 39, name: "Educational Platforms", sku: "FC-WEB-009", category: "Websites", rateINR: 250000, rateFormatted: "₹2,50,000", summary: "Learning websites with course delivery, student accounts, assessments and payments.", includedIn: "Add-on only" },
  { id: 40, name: "Website Maintenance", sku: "FC-WEB-010", category: "Websites", rateINR: 215000, rateFormatted: "₹2,15,000", summary: "Ongoing updates, security, backups, performance monitoring and minor content changes to keep websites running smoothly.", includedIn: "Growth" },
  { id: 41, name: "CRM Systems", sku: "FC-SFT-001", category: "Software", rateINR: 350000, rateFormatted: "₹3,50,000", summary: "Custom CRM setup to manage leads, customers, sales pipelines and reporting in one place.", includedIn: "Professional" },
  { id: 42, name: "ERP Solutions", sku: "FC-SFT-002", category: "Software", rateINR: 350000, rateFormatted: "₹3,50,000", summary: "Integrated enterprise software unifying finance, inventory, sales, HR and operations in a single system.", includedIn: "Professional" },
  { id: 43, name: "HRMS Platforms", sku: "FC-SFT-003", category: "Software", rateINR: 250000, rateFormatted: "₹2,50,000", summary: "HR software for employee records, attendance, leave, payroll and performance management.", includedIn: "Add-on only" },
  { id: 44, name: "Inventory Systems", sku: "FC-SFT-004", category: "Software", rateINR: 70000, rateFormatted: "₹70,000", summary: "Software to track stock, purchases, sales and reorder levels across one or more locations.", includedIn: "Enterprise" },
  { id: 45, name: "Billing Software", sku: "FC-SFT-005", category: "Software", rateINR: 250000, rateFormatted: "₹2,50,000", summary: "Invoicing and billing systems with taxes, recurring billing, payment tracking and reports.", includedIn: "Enterprise" },
  { id: 46, name: "POS Systems", sku: "FC-SFT-006", category: "Software", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Point-of-sale systems for retail and F&B with billing, inventory sync and sales analytics.", includedIn: "Add-on only" },
  { id: 47, name: "Custom Dashboards", sku: "FC-SFT-007", category: "Software", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Tailored real-time dashboards that consolidate business data into clear visual insights.", includedIn: "Custom Corporate" },
  { id: 48, name: "Internal Portals", sku: "FC-SFT-008", category: "Software", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Secure employee, vendor or partner portals for workflows, documents and communication.", includedIn: "Add-on only" },
  { id: 49, name: "Workflow Systems", sku: "FC-SFT-009", category: "Software", rateINR: 250000, rateFormatted: "₹2,50,000", summary: "Software that digitizes approvals, task routing and business processes end to end.", includedIn: "Custom Corporate" },
  { id: 50, name: "Enterprise Applications", sku: "FC-SFT-010", category: "Software", rateINR: 350000, rateFormatted: "₹3,50,000", summary: "Custom large-scale business applications designed around an organization's specific processes and scale.", includedIn: "Enterprise, Custom Corporate" },
  { id: 51, name: "Android Apps", sku: "FC-APP-001", category: "Mobile Apps", rateINR: 215000, rateFormatted: "₹2,15,000", summary: "Native Android application design and development, from concept to Play Store launch.", includedIn: "Professional" },
  { id: 52, name: "iOS Apps", sku: "FC-APP-002", category: "Mobile Apps", rateINR: 250000, rateFormatted: "₹2,50,000", summary: "Native iOS application design and development, from concept to App Store launch.", includedIn: "Professional" },
  { id: 53, name: "Flutter Applications", sku: "FC-APP-003", category: "Mobile Apps", rateINR: 650000, rateFormatted: "₹6,50,000", summary: "Cross-platform mobile apps built with Flutter from a single codebase for Android and iOS.", includedIn: "Add-on only" },
  { id: 54, name: "React Native Applications", sku: "FC-APP-004", category: "Mobile Apps", rateINR: 650000, rateFormatted: "₹6,50,000", summary: "Cross-platform mobile apps built with React Native for Android and iOS.", includedIn: "Add-on only" },
  { id: 55, name: "Customer Apps", sku: "FC-APP-005", category: "Mobile Apps", rateINR: 500000, rateFormatted: "₹5,00,000", summary: "Branded mobile apps for customers covering accounts, orders, loyalty and support.", includedIn: "Add-on only" },
  { id: 56, name: "Delivery Apps", sku: "FC-APP-006", category: "Mobile Apps", rateINR: 500000, rateFormatted: "₹5,00,000", summary: "Apps for order placement, rider assignment, live tracking and delivery management.", includedIn: "Add-on only" },
  { id: 57, name: "Booking Apps", sku: "FC-APP-007", category: "Mobile Apps", rateINR: 500000, rateFormatted: "₹5,00,000", summary: "Mobile apps for scheduling and paying for appointments, services or events.", includedIn: "Add-on only" },
  { id: 58, name: "Marketplace Apps", sku: "FC-APP-008", category: "Mobile Apps", rateINR: 500000, rateFormatted: "₹5,00,000", summary: "Multi-vendor mobile marketplaces with listings, chat, payments and seller management.", includedIn: "Add-on only" },
  { id: 59, name: "Internal Employee Apps", sku: "FC-APP-009", category: "Mobile Apps", rateINR: 650000, rateFormatted: "₹6,50,000", summary: "Mobile apps for staff covering attendance, tasks, approvals and internal communication.", includedIn: "Add-on only" },
  { id: 60, name: "SaaS Applications", sku: "FC-APP-010", category: "Mobile Apps", rateINR: 600000, rateFormatted: "₹6,00,000", summary: "End-to-end design and development of subscription-based software products, including multi-tenant architecture and billing.", includedIn: "Enterprise" },
  { id: 61, name: "Shopify Development", sku: "FC-ECM-001", category: "E-Commerce", rateINR: 70000, rateFormatted: "₹70,000", summary: "Shopify store setup, theme customization, app integration and launch.", includedIn: "Growth" },
  { id: 62, name: "WooCommerce Development", sku: "FC-ECM-002", category: "E-Commerce", rateINR: 70000, rateFormatted: "₹70,000", summary: "WooCommerce store development on WordPress with custom features and payment integrations.", includedIn: "Add-on only" },
  { id: 63, name: "Marketplace Setup", sku: "FC-ECM-003", category: "E-Commerce", rateINR: 250000, rateFormatted: "₹2,50,000", summary: "Onboarding and configuration of seller accounts on online marketplaces such as Amazon and Flipkart.", includedIn: "Add-on only" },
  { id: 64, name: "Product Catalog Management", sku: "FC-ECM-004", category: "E-Commerce", rateINR: 215000, rateFormatted: "₹2,15,000", summary: "Structuring, uploading and maintaining product data, images and attributes across sales channels.", includedIn: "Add-on only" },
  { id: 65, name: "Product Listing Optimization", sku: "FC-ECM-005", category: "E-Commerce", rateINR: 215000, rateFormatted: "₹2,15,000", summary: "Optimization of titles, descriptions, keywords and images to improve search visibility and conversion.", includedIn: "Add-on only" },
  { id: 66, name: "Conversion Optimization", sku: "FC-ECM-006", category: "E-Commerce", rateINR: 70000, rateFormatted: "₹70,000", summary: "Analysis and testing of pages and funnels to increase the share of visitors who buy or enquire.", includedIn: "Starter, Growth" },
  { id: 67, name: "Checkout Optimization", sku: "FC-ECM-007", category: "E-Commerce", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Streamlining checkout flow, payment options and cart recovery to reduce abandonment.", includedIn: "Growth" },
  { id: 68, name: "Sales Funnel Creation", sku: "FC-ECM-008", category: "E-Commerce", rateINR: 215000, rateFormatted: "₹2,15,000", summary: "Design and build of end-to-end funnels from lead capture to purchase, with automation and tracking.", includedIn: "Growth" },
  { id: 69, name: "B2B Commerce Systems", sku: "FC-ECM-009", category: "E-Commerce", rateINR: 250000, rateFormatted: "₹2,50,000", summary: "Online ordering for business buyers with bulk pricing, credit terms, quotes and account management.", includedIn: "Add-on only" },
  { id: 70, name: "Subscription Commerce", sku: "FC-ECM-010", category: "E-Commerce", rateINR: 250000, rateFormatted: "₹2,50,000", summary: "Recurring-order commerce models with subscription billing, renewals and retention workflows.", includedIn: "Add-on only" },
  { id: 71, name: "SOP Development", sku: "FC-OPS-001", category: "Operations", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Documentation of standard operating procedures so processes are repeatable and teams stay consistent.", includedIn: "Starter" },
  { id: 72, name: "Workflow Design", sku: "FC-OPS-002", category: "Operations", rateINR: 50000, rateFormatted: "₹50,000", summary: "Mapping and redesigning business processes to remove bottlenecks and improve handoffs.", includedIn: "Starter" },
  { id: 73, name: "Operations Audits", sku: "FC-OPS-003", category: "Operations", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Review of processes, costs, team and systems to find inefficiencies and prioritize fixes.", includedIn: "Starter, Growth" },
  { id: 74, name: "KPI Frameworks", sku: "FC-OPS-004", category: "Operations", rateINR: 215000, rateFormatted: "₹2,15,000", summary: "Definition of metrics, targets and reporting cadence aligned to business goals.", includedIn: "Starter, Growth" },
  { id: 75, name: "Process Automation", sku: "FC-OPS-005", category: "Operations", rateINR: 215000, rateFormatted: "₹2,15,000", summary: "Automating repetitive manual tasks using software tools and integrations.", includedIn: "Enterprise" },
  { id: 76, name: "Department Structuring", sku: "FC-OPS-006", category: "Operations", rateINR: 650000, rateFormatted: "₹6,50,000", summary: "Designing departmental structures, roles, reporting lines and responsibilities for scale.", includedIn: "Professional, Custom Corporate" },
  { id: 77, name: "Team Performance Systems", sku: "FC-OPS-007", category: "Operations", rateINR: 70000, rateFormatted: "₹70,000", summary: "Frameworks for goals, reviews, incentives and tracking of individual and team performance.", includedIn: "Professional" },
  { id: 78, name: "Vendor Management Systems", sku: "FC-OPS-008", category: "Operations", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Processes and tools to onboard, evaluate, contract and monitor vendors.", includedIn: "Enterprise" },
  { id: 79, name: "Procurement Optimization", sku: "FC-OPS-009", category: "Operations", rateINR: 50000, rateFormatted: "₹50,000", summary: "Review and redesign of purchasing practices to cut costs and improve supplier terms.", includedIn: "Enterprise" },
  { id: 80, name: "Operations Transformation", sku: "FC-OPS-010", category: "Operations", rateINR: 50000, rateFormatted: "₹50,000", summary: "End-to-end redesign of the operating model, processes and systems for a step-change in efficiency.", includedIn: "Professional" },
  { id: 81, name: "Financial Planning", sku: "FC-FIN-001", category: "Finance", rateINR: 250000, rateFormatted: "₹2,50,000", summary: "Short and long-term financial plans, projections and scenario models to guide decisions.", includedIn: "Add-on only" },
  { id: 82, name: "Budgeting Systems", sku: "FC-FIN-002", category: "Finance", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Budget structures, approval processes and tracking tools for departmental spending control.", includedIn: "Growth" },
  { id: 83, name: "Cash Flow Management", sku: "FC-FIN-003", category: "Finance", rateINR: 250000, rateFormatted: "₹2,50,000", summary: "Forecasting, monitoring and optimizing cash inflows and outflows to maintain liquidity.", includedIn: "Growth" },
  { id: 84, name: "MIS Reporting", sku: "FC-FIN-004", category: "Finance", rateINR: 650000, rateFormatted: "₹6,50,000", summary: "Management information systems delivering regular, structured reports on financial and operational performance.", includedIn: "Professional" },
  { id: 85, name: "Investor Reporting", sku: "FC-FIN-005", category: "Finance", rateINR: 215000, rateFormatted: "₹2,15,000", summary: "Periodic investor updates with financials, KPIs and narrative to maintain transparency and confidence.", includedIn: "Enterprise" },
  { id: 86, name: "Financial Dashboards", sku: "FC-FIN-006", category: "Finance", rateINR: 350000, rateFormatted: "₹3,50,000", summary: "Live dashboards for revenue, costs, margins and cash position.", includedIn: "Professional" },
  { id: 87, name: "Cost Optimization", sku: "FC-FIN-007", category: "Finance", rateINR: 215000, rateFormatted: "₹2,15,000", summary: "Identification and execution of cost reductions without hurting output or quality.", includedIn: "Add-on only" },
  { id: 88, name: "Business Valuation Support", sku: "FC-FIN-008", category: "Finance", rateINR: 150000, rateFormatted: "₹1,50,000", summary: "Valuation analysis and supporting documentation for fundraising, M&A or exits.", includedIn: "Enterprise" },
  { id: 89, name: "Fundraising Support", sku: "FC-FIN-009", category: "Finance", rateINR: 215000, rateFormatted: "₹2,15,000", summary: "Investor targeting, materials, financial models and process support for raising capital.", includedIn: "Enterprise, Custom Corporate" },
  { id: 90, name: "Strategic Finance Advisory", sku: "FC-FIN-010", category: "Finance", rateINR: 215000, rateFormatted: "₹2,15,000", summary: "Senior advice on capital structure, financial strategy and major financial decisions.", includedIn: "Enterprise, Custom Corporate" },
  { id: 91, name: "AI Chatbots", sku: "FC-AI-001", category: "AI & Automation", rateINR: 350000, rateFormatted: "₹3,50,000", summary: "Custom chatbots for websites, WhatsApp and apps to handle enquiries, sales and support.", includedIn: "Add-on only" },
  { id: 92, name: "Customer Support Automation", sku: "FC-AI-002", category: "AI & Automation", rateINR: 350000, rateFormatted: "₹3,50,000", summary: "AI-driven ticket handling, auto-responses and routing to reduce support workload.", includedIn: "Professional" },
  { id: 93, name: "CRM Automation", sku: "FC-AI-003", category: "AI & Automation", rateINR: 350000, rateFormatted: "₹3,50,000", summary: "Automating CRM tasks such as lead assignment, follow-ups and data entry with AI and workflows.", includedIn: "Add-on only" },
  { id: 94, name: "Workflow Automation", sku: "FC-AI-004", category: "AI & Automation", rateINR: 350000, rateFormatted: "₹3,50,000", summary: "AI-enabled automation of multi-step business workflows across tools and teams.", includedIn: "Professional" },
  { id: 95, name: "Lead Qualification Systems", sku: "FC-AI-005", category: "AI & Automation", rateINR: 350000, rateFormatted: "₹3,50,000", summary: "Automated scoring and qualification of inbound leads so sales focuses on the best prospects.", includedIn: "Add-on only" },
  { id: 96, name: "AI Content Systems", sku: "FC-AI-006", category: "AI & Automation", rateINR: 350000, rateFormatted: "₹3,50,000", summary: "AI-assisted pipelines to produce, review and publish marketing and business content at scale.", includedIn: "Add-on only" },
  { id: 97, name: "AI Analytics Dashboards", sku: "FC-AI-007", category: "AI & Automation", rateINR: 350000, rateFormatted: "₹3,50,000", summary: "Dashboards that use AI to surface insights, anomalies and recommendations from business data.", includedIn: "Add-on only" },
  { id: 98, name: "AI Knowledge Bases", sku: "FC-AI-008", category: "AI & Automation", rateINR: 350000, rateFormatted: "₹3,50,000", summary: "Searchable AI-powered knowledge bases built on company documents and data.", includedIn: "Enterprise" },
  { id: 99, name: "Predictive Analytics", sku: "FC-AI-009", category: "AI & Automation", rateINR: 350000, rateFormatted: "₹3,50,000", summary: "Models that forecast demand, churn, sales and other outcomes from historical data.", includedIn: "Enterprise, Custom Corporate" },
  { id: 100, name: "Custom AI Solutions", sku: "FC-AI-010", category: "AI & Automation", rateINR: 350000, rateFormatted: "₹3,50,000", summary: "Bespoke AI solutions built around a specific business problem, from scoping to deployment.", includedIn: "Custom Corporate" },
];
