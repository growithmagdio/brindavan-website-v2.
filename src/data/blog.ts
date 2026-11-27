import type { BreadcrumbLink } from "@/data/about";

export interface BlogPost {
  title: string;
  slug: string;
  date: string;
  author: string;
  category: string;
  excerpt: string;
  content: string[];
  highlights?: string[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    title: "Singapore: The Best Country to Incorporate a New Company",
    slug: "singapore-the-best-country-to-incorporate-a-new-company",
    date: "2024-06-15",
    author: "Brindavan Accounts",
    category: "Company Incorporation",
    excerpt:
      "Discover why Singapore consistently ranks as one of the best places in the world to start and grow a business, from its pro-business policies to its strategic location in Asia.",
    content: [
      "Singapore has long been recognised as one of the most attractive destinations for company incorporation. With its strategic location at the heart of Southeast Asia, robust legal framework, and a government that actively supports entrepreneurship, the city-state continues to draw businesses from around the world.",
      "One of the most compelling reasons to incorporate in Singapore is the ease of doing business. The Accounting and Corporate Regulatory Authority (ACRA) has streamlined the incorporation process so that a company can be set up within a single day, provided all documentation is in order. This efficiency is a hallmark of Singapore's approach to governance and regulation.",
      "Singapore's corporate tax rate is capped at 17%, one of the lowest in the region. In addition, the government offers a range of tax incentives for startups and SMEs, including partial tax exemptions for the first three years of operation. There is no capital gains tax, and dividends paid by Singapore-resident companies are tax-exempt for shareholders.",
      "The country's legal system, based on English common law, provides a transparent, predictable, and well-enforced regulatory environment. Intellectual property protections are strong, and dispute resolution mechanisms are efficient and trusted by international businesses.",
      "Singapore's strategic location makes it a natural gateway to the Asia-Pacific region. With world-class infrastructure, a highly educated workforce, and one of the busiest ports in the world, businesses based in Singapore enjoy seamless connectivity to major markets across Asia, the Middle East, and beyond.",
      "The government's support for innovation and entrepreneurship is visible through programmes like the Enterprise Development Grant (EDG), the Startup SG Founder scheme, and a wide range of industry-specific grants. These initiatives help businesses at every stage of growth, from early-stage startups to established enterprises looking to expand.",
      "Banking infrastructure in Singapore is highly developed. Global and regional banks offer a full spectrum of business banking services, from multi-currency accounts to trade finance facilities. Opening a corporate bank account in Singapore is straightforward, though compliance requirements around Know Your Customer (KYC) and Anti-Money Laundering (AML) are rigorously enforced.",
      "For foreign entrepreneurs, Singapore offers several visa schemes, including the EntrePass for founders of innovative startups and the Employment Pass for professionals. These schemes, combined with a stable political environment and high quality of life, make Singapore an attractive base for both business and personal life.",
      "In summary, Singapore's combination of a pro-business regulatory environment, competitive tax regime, strategic location, and strong infrastructure makes it the ideal destination for company incorporation. Whether you are a first-time founder or a multinational expanding into Asia, Singapore offers the ecosystem to support your ambitions.",
    ],
    highlights: [
      "Company incorporation can be completed in as little as one day",
      "Corporate tax rate capped at 17% with startup exemptions",
      "No capital gains tax and tax-exempt dividends",
      "Strategic gateway to Asia-Pacific markets",
      "Strong intellectual property protections",
      "Government grants for startups and SMEs",
    ],
  },
];

export const BLOG_PAGE_CONTENT = {
  title: "Blog",
  subtitle:
    "Insights on accounting, tax, and business compliance in Singapore from the Brindavan Accounts team.",
  breadcrumbs: [{ label: "Blog" }] as BreadcrumbLink[],
} as const;

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
