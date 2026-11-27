import { TESTIMONIALS } from "@/data/about";
import { FAQ_ITEMS } from "@/data/resources";
import { FEATURED_SERVICE_SLUGS, SERVICE_DETAILS, getServiceBySlug, type ServiceDetail } from "@/data/services";

export interface HomeStat {
  end: number;
  suffix: string;
  label: string;
  filled: boolean;
}

export interface HomeCard {
  title: string;
  description: string;
}

export interface AccreditationLogo {
  name: string;
  alt: string;
  src: string;
  href: string;
  width: number;
  height: number;
  maxWidth: number;
  variant?: "wide" | "seal";
}

export interface AccreditationGroup {
  label: string;
  title: string;
  description: string;
  logos: AccreditationLogo[];
}

export interface HomeAccreditations {
  eyebrow: string;
  titlePrefix: string;
  titleEmphasis: string;
  titleSuffix: string;
  description: string;
  groups: AccreditationGroup[];
}

function isServiceDetail(service: ServiceDetail | undefined): service is ServiceDetail {
  return service !== undefined;
}

export const HOME_HERO = {
  badge: "Trusted Since 2008 in Singapore",
  titlePrefix: "Your Business",
  titleEmphasis: "Deserves",
  titleSuffix: "Effortless Compliance",
  description:
    "Brindavan Accounts handles your accounting, tax filing, company incorporation, and compliance so you can focus on growing your business in Singapore.",
  primaryCta: {
    label: "Get Started",
    href: "/contact",
  },
  secondaryCta: {
    label: "Explore Services",
    href: "/services",
  },
} as const;

// Source: WordPress site-wide stats block (docs/wordpress-export/pages/home.md).
export const HOME_STATS: HomeStat[] = [
  { end: 100, suffix: "%", label: "Client\nSuccess", filled: false },
  { end: 19, suffix: "+", label: "Years of\nExperience", filled: true },
  { end: 30, suffix: "+", label: "Industry Verticals\nServed", filled: false },
  { end: 200, suffix: "+", label: "USD Million\nAssignments Value", filled: true },
];

export const HOME_ABOUT = {
  eyebrow: "About Us",
  titlePrefix: "Built for",
  titleEmphasis: "real-world",
  titleSuffix: "accounting ops",
  directorName: "Jayasri",
  directorTitle: "Founder & Director",
  directorSummary: "37+ Years in Audit, Finance & Consulting",
  directorAward: "Vishwa Maanya Award for Finance, 2024",
} as const;

export const HOME_PROBLEMS: HomeCard[] = [
  {
    title: "Complex Regulations",
    description:
      "Singapore's IRAS, ACRA, and GST requirements change constantly. Missing a deadline can quickly turn into avoidable penalties.",
  },
  {
    title: "Time-Consuming Compliance",
    description:
      "Annual returns, GST filings, payroll, and reporting work can pull founders away from revenue-generating decisions.",
  },
  {
    title: "Scattered Documents",
    description:
      "Bank statements, receipts, and tax records often end up spread across inboxes, shared drives, and laptops with no consistent workflow.",
  },
];

export const HOME_ACCREDITATIONS: HomeAccreditations = {
  eyebrow: "Memberships & Accreditations",
  titlePrefix: "Recognized by the",
  titleEmphasis: "institutions",
  titleSuffix: "that shape compliance work",
  description:
    "Brindavan Accounts maintains active professional memberships and accreditation relationships across the accounting, tax, and regulatory bodies that matter most to Singapore businesses.",
  groups: [
    {
      label: "Professional Memberships",
      title: "Our professional memberships",
      description:
        "Professional affiliations that reinforce technical standards, continuing education, and cross-border practice credibility.",
      logos: [
        {
          name: "Singapore Chartered Tax Professionals",
          alt: "Singapore Chartered Tax Professionals logo",
          src: "/images/accreditations/sctp.png",
          href: "https://www.sctp.org.sg/",
          width: 1228,
          height: 658,
          maxWidth: 172,
          variant: "wide",
        },
        {
          name: "Institute of Singapore Chartered Accountants",
          alt: "Institute of Singapore Chartered Accountants logo",
          src: "/images/accreditations/isca.png",
          href: "https://www.isca.org.sg/",
          width: 1825,
          height: 400,
          maxWidth: 200,
          variant: "wide",
        },
        {
          name: "The Institute of Cost Accountants of India",
          alt: "The Institute of Cost Accountants of India logo",
          src: "/images/accreditations/icmai.png",
          href: "https://www.icmai.in/icmai/",
          width: 2850,
          height: 900,
          maxWidth: 220,
          variant: "wide",
        },
        {
          name: "CPA Australia",
          alt: "CPA Australia logo",
          src: "/images/accreditations/cpa-australia.png",
          href: "https://www.cpaaustralia.com.au/about-cpa-australia",
          width: 1200,
          height: 650,
          maxWidth: 152,
          variant: "seal",
        },
      ],
    },
    {
      label: "Accredited Agents",
      title: "We are accredited agents of",
      description:
        "Accreditation links that support regulated filings, company administration, and tax-facing workflows for businesses operating in Singapore.",
      logos: [
        {
          name: "Accounting and Corporate Regulatory Authority",
          alt: "Accounting and Corporate Regulatory Authority logo",
          src: "/images/accreditations/acra.png",
          href: "https://www.acra.gov.sg/",
          width: 205,
          height: 88,
          maxWidth: 176,
          variant: "wide",
        },
        {
          name: "Inland Revenue Authority of Singapore",
          alt: "Inland Revenue Authority of Singapore logo",
          src: "/images/accreditations/iras.png",
          href: "https://www.iras.gov.sg/",
          width: 106,
          height: 114,
          maxWidth: 88,
          variant: "seal",
        },
      ],
    },
  ],
};

export const HOME_WORKFLOW = {
  eyebrow: "How It Works",
  titlePrefix: "Simple.",
  titleEmphasis: "Streamlined.",
  titleSuffix: "Stress-free.",
  steps: [
    {
      num: "01",
      title: "Kick Off",
      desc: "Tell us where you need support, and we map the scope, deadlines, and document flow around your business.",
    },
    {
      num: "02",
      title: "Organize",
      desc: "We set up a structured collection process for bank statements, receipts, payroll inputs, and compliance records.",
    },
    {
      num: "03",
      title: "Process",
      desc: "Our team handles bookkeeping, filings, reconciliations, and compliance follow-through with clear accountability.",
    },
    {
      num: "04",
      title: "Report",
      desc: "You receive practical updates, clean financial reporting, and reminders before each key deadline.",
    },
  ],
} as const;

export const HOME_SERVICES = {
  titlePrefix: "Everything your business needs,",
  titleEmphasis: "under one roof",
  description:
    "From company setup to annual compliance, Brindavan covers the essential finance and corporate support needed to run smoothly in Singapore.",
  featuredServices: FEATURED_SERVICE_SLUGS.map((slug) => getServiceBySlug(slug)).filter(isServiceDetail),
  cta: {
    label: "View all 12 services",
    href: "/services",
  },
} as const;

export const HOME_DOCUMENT_FLOW = {
  eyebrow: "Structured document workflows",
  titlePrefix: "Upload documents.",
  titleEmphasis: "Stay organized.",
  description:
    "Our client portal gives you a secure workspace to upload statements, receipts, payroll inputs, and filing records — replacing ad hoc email chains with a clear, repeatable handoff process.",
  primaryCta: {
    label: "Access Client Portal",
    href: "/portal",
  },
  secondaryCta: {
    label: "See Our Services",
    href: "/services",
  },
} as const;

// The homepage grid fits three cards per row, so it shows three of the four real
// WordPress testimonials. The full set is on /about/testimonials.
const HOME_TESTIMONIAL_NAMES = ["Mr. Kiran", "Mr. Mukesh Sharma", "Ms. Adrian"] as const;

function pickByKey<T>(items: readonly T[], keys: readonly string[], keyOf: (item: T) => string, label: string): T[] {
  return keys.map((key) => {
    const item = items.find((candidate) => keyOf(candidate) === key);
    if (!item) throw new Error(`${label}: no entry for "${key}"`);
    return item;
  });
}

export const HOME_TESTIMONIALS = {
  titlePrefix: "Trusted by clients from",
  titleEmphasis: "19 countries",
  titleSuffix: "",
  items: pickByKey(TESTIMONIALS, HOME_TESTIMONIAL_NAMES, (t) => t.name, "HOME_TESTIMONIALS"),
  cta: {
    label: "View all testimonials",
    href: "/about/testimonials",
  },
} as const;

// A short selection from FAQ_ITEMS (the full list is on /resources/faq).
const HOME_FAQ_QUESTIONS = [
  "What services does Brindavan Accounts offer?",
  "Can a foreigner be a shareholder and director?",
  "Must a Singapore local resident be a director of the company?",
  "Do I need to visit Singapore in person?",
  "How long does it take to incorporate a company in Singapore?",
  "Do I need to be GST registered on incorporation?",
] as const;

export const HOME_FAQS = pickByKey(FAQ_ITEMS, HOME_FAQ_QUESTIONS, (f) => f.question, "HOME_FAQS").map((f) => ({
  q: f.question,
  a: f.answer,
}));

export const SERVICES_PAGE_CONTENT = {
  title: "Our Services",
  subtitle:
    "Browse the full range of accounting, tax, incorporation, and compliance support available through Brindavan Accounts.",
  intro:
    "Use this directory to explore the 12 active service lines and jump into the area where your business needs support right now.",
  note: "Each service page gives a practical overview of the work Brindavan handles, the workflow it supports, and how to start the conversation.",
  cta: {
    label: "Talk to Brindavan",
    href: "/contact",
  },
} as const;

export const SERVICE_CATALOG = SERVICE_DETAILS.map((service) => ({
  slug: service.slug,
  title: service.title,
  description: service.shortDescription,
}));
