export interface Testimonial {
  name: string;
  company: string;
  text: string;
}

export interface Milestone {
  year: number;
  label: string;
}

export interface Differentiator {
  title: string;
  description: string;
}

export interface BreadcrumbLink {
  label: string;
  href?: string;
}

export const ABOUT_PAGE_CONTENT = {
  about: {
    title: "About Us",
    subtitle:
      "Your trusted partner for accounting, tax, and corporate services in Singapore since 2008.",
    breadcrumbs: [{ label: "About Us" }] as BreadcrumbLink[],
    storyEyebrow: "Our Story",
    storyTitlePrefix: "From sole proprietorship to",
    storyTitleEmphasis: "full-service partner",
    valuesHeadingPrefix: "What",
    valuesHeadingEmphasis: "drives",
    valuesHeadingSuffix: "us",
    timelineHeadingPrefix: "How Brindavan",
    timelineHeadingEmphasis: "grew",
    timelineHeadingSuffix: "with our clients",
    directorCardHeading: "Led by experience. Built on trust.",
    directorCardBody:
      "Every Brindavan engagement is shaped by decades of finance, audit, and business advisory experience. Clients come to us for precision and stay because the relationship remains personal.",
    directorCta: {
      label: "About Our Director",
      href: "/about/director",
    },
  },
  director: {
    title: "About Our Director",
    subtitle: "37+ years of experience in audit, finance, and consulting.",
    breadcrumbs: [
      { label: "About Us", href: "/about" },
      { label: "About Our Director" },
    ] as BreadcrumbLink[],
    expertiseHeading: "Areas of Expertise",
    membershipsHeading: "Professional Memberships & Credentials",
  },
  whyUs: {
    title: "Why Customers Prefer Us",
    subtitle: "What sets Brindavan apart from the rest.",
    breadcrumbs: [
      { label: "About Us", href: "/about" },
      { label: "Why Customers Prefer Us" },
    ] as BreadcrumbLink[],
    ctaTitle: "Ready to experience the difference?",
    ctaBody:
      "Join clients from 19 countries who trust Brindavan for accounting, tax, and compliance support in Singapore.",
    cta: {
      label: "Get in Touch",
      href: "/contact",
    },
  },
  testimonials: {
    title: "Testimonials",
    subtitle: "Hear from the businesses we've helped grow.",
    breadcrumbs: [
      { label: "About Us", href: "/about" },
      { label: "Testimonials" },
    ] as BreadcrumbLink[],
  },
} as const;

export const DIRECTOR = {
  name: "Jayasri",
  title: "Founder & Director",
  photo: "/images/director-jayasri.jpg",
  bio: [
    "With over 37 years of experience spanning audit, accounts, finance, M&A, and consulting, Jayasri founded Brindavan Accounts with a singular focus: delivering personal, hands-on service to every client.",
    "Her career has been defined by a commitment to building relationships built on trust and transparency. Every client of Brindavan has come through referrals, which reflects the quality and reliability of her work.",
    "In November 2024, Jayasri was honored with the Vishwa Maanya Award for Finance, presented by the Karnataka Press Club Council and Kannada Sangha.",
  ],
  award: {
    title: "Vishwa Maanya Award for Finance 2024",
    body: "Karnataka Press Club Council / Kannada Sangha · November 9, 2024",
  },
  expertise: [
    "Financial Management",
    "Accounting & Auditing",
    "Taxation",
    "Strategic Planning",
    "Business Development",
    "Risk Management",
    "M&A Consulting",
  ],
  memberships: [
    "ACRA Registered Filing Agent (FA20153940)",
    "D&B Registered",
    "IFZA Dubai Partner",
    "Global Ready Talent Programme Approved",
  ],
} as const;

export const COMPANY = {
  name: "Brindavan Lian Meng Pte. Ltd.",
  mission:
    "Service to clients with utmost dedication and address their concerns timely.",
  vision:
    "Supporting clients to realise their business goals. To be the sought-after corporate service provider in Singapore.",
  values: [
    {
      title: "Transparency",
      description:
        "No hidden costs or agenda. Clear, upfront communication at every step.",
    },
    {
      title: "Dedication",
      description:
        "Service to clients with utmost commitment. Your concerns are addressed in a timely, accountable way.",
    },
    {
      title: "Personal Touch",
      description:
        "Real people, real conversations. We build lasting relationships, not ticket numbers.",
    },
  ],
  description:
    "From a sole proprietorship in 2008 to a full-service corporate solutions provider, Brindavan has grown alongside its clients, handling accounting, compliance, tax, and advisory for clients from 19 countries.",
} as const;

export const MILESTONES: Milestone[] = [
  { year: 2008, label: "Founded as a sole proprietorship" },
  { year: 2015, label: "Incorporated as a private limited company" },
  { year: 2016, label: "Moved into the Ubi Road office" },
  { year: 2023, label: "Expanded into payments and business support services" },
];

export const DIFFERENTIATORS: Differentiator[] = [
  {
    title: "Transparency in Dealing",
    description:
      "No hidden costs or agenda. We believe in clear, upfront communication so you always know what you are paying for.",
  },
  {
    title: "3D Support Across India & Singapore",
    description:
      "Cross-border compliance support through our associate network in India, covering tax, filings, and regulatory matters.",
  },
  {
    title: "Responsive Client Access",
    description:
      "When deadlines tighten or urgent questions come up, our team stays accessible and practical instead of pushing you into a queue.",
  },
  {
    title: "Warmth in Handling Clients",
    description:
      "We treat every client like family. Personal attention and care matter as much as the technical work.",
  },
  {
    title: "One-Stop Solutions",
    description:
      "From incorporation and banking support to trade finance, visa, logistics, and IP-related coordination, we keep the moving parts together.",
  },
  {
    title: "Professionally Qualified Team",
    description:
      "Our team brings decades of combined experience in accounting, audit, tax, and corporate governance.",
  },
  {
    title: "Personal Rapport, Not Bots",
    description:
      "You will always speak with a real person who understands your business and context.",
  },
  {
    title: "Respect for Client Time",
    description:
      "Deadlines matter. We deliver on time and proactively keep you ahead of filing dates.",
  },
  {
    title: "Cloud-Based Document Storage",
    description:
      "Secure, accessible, and organized. Your records stay available when you need them without the usual paper chase.",
  },
];

// Source: WordPress /testimonials/ (docs/wordpress-export/pages/testimonials.md).
// Quotes are verbatim apart from trivial typo fixes; attributions match WordPress.
// Do not add testimonials here unless the client has supplied and approved them.
export const TESTIMONIALS: Testimonial[] = [
  {
    name: "Mr. Kiran",
    company: "",
    text: "We switched from a very top firm in Singapore to Brindavan. We are satisfied with the personal touch of Ms. Jayasri in addressing our concerns.",
  },
  {
    name: "Zurong Global",
    company: "",
    text: "We were given banking support from Brindavan timely so that we could carry on our business.",
  },
  {
    name: "Mr. Mukesh Sharma",
    company: "",
    text: "We were given trade finance support timely to increase our business timely that we increased 4 fold between 2011-2016.",
  },
  {
    name: "Ms. Adrian",
    company: "Technobind Solutions",
    text: "We got back SGD 100,000 transferred wrongly by us to a scammer. Jayasri interfered and got us the funds in 2019 in an hour's time.",
  },
];
