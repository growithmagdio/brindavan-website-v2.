import type { BreadcrumbLink } from "@/data/about";
import downloadItemsData from "@/data/download-items.json";

export interface FAQItem {
  question: string;
  answer: string;
}

export interface DownloadItem {
  title: string;
  filename: string;
  fileType: string;
  description: string;
}

export interface ComplianceEntry {
  item: string;
  deadline: string;
  authority: string;
}

export interface CompliancePeriod {
  fye: string;
  description: string;
  entries: ComplianceEntry[];
}

export interface IndustryVertical {
  name: string;
  examples: string[];
}

export interface ProjectHighlight {
  title: string;
  description: string;
  category: "major" | "minor";
  value?: string;
}

// Sources: WordPress /faq/ (docs/wordpress-export/pages/faq.md) for the Singapore company
// questions; /company-incorporation/, /tax-filing/, /why-customers-prefers-us/,
// /about-our-director/ and /clients-verticals-served/ for the firm questions.
// Every fact here must be traceable to the WordPress export.
export const FAQ_ITEMS: FAQItem[] = [
  {
    question: "What services does Brindavan Accounts offer?",
    answer:
      "We provide a comprehensive range of services including accounting and bookkeeping, tax filing, company incorporation, compliance support, corporate secretarial services, payroll management, audit co-ordination, advisory, outsourced CFO support, nominee director services, payments, and errand services.",
  },
  {
    question: "Why set up a private limited (Pte. Ltd.) company?",
    answer:
      "A private limited company is the most popular business entity in Singapore. It has a separate legal status from its shareholders, directors have limited liability for its debts and losses, and its name usually includes \"Pte. Ltd.\". The disadvantage is ongoing ACRA and IRAS compliance, which you can outsource to us.",
  },
  {
    question: "What are the advantages of a Pte. Ltd. company?",
    answer:
      "Shareholders are not personally liable for the company's debts and losses. The company benefits from local company tax incentives, exemptions and special government grants. It is more attractive to investors, and it has better growth potential, as it can go public and raise funds publicly.",
  },
  {
    question: "Can a foreigner be a shareholder and director?",
    answer:
      "Yes. Singapore has no restrictions on foreign ownership of businesses. Note that the company also needs a director who is a Singapore resident (see below).",
  },
  {
    question: "Must a Singapore local resident be a director of the company?",
    answer:
      "Yes, this is required. The director must be a Singapore citizen or permanent resident. They do not need to hold shares in the company, and no CPF or income tax needs to be paid for them on their director fees. If you do not have a local director, our nominee director service can help.",
  },
  {
    question: "Do I need to visit Singapore in person?",
    answer:
      "No need. We can handle the documents remotely, wherever you are located. Please speak to our friendly customer service officers.",
  },
  {
    question: "Can I have my own constitution, or must I use the model constitution?",
    answer:
      "You can have your own. We can draft your own constitution, and a standard constitution is included free in our company incorporation package.",
  },
  {
    question: "How long does it take to incorporate a company in Singapore?",
    answer:
      "Once we have received all the required documents, incorporating the company takes one hour. All the documents can be completed remotely, and the relevant formats and steps are available in our Downloads section.",
  },
  {
    question: "What documents are needed for company incorporation?",
    answer:
      "We confirm the documents needed when we send you a quote. The relevant formats, including our KYC forms, Form 45 and the director interest form, are available in our Downloads section.",
  },
  {
    question: "Can my business use a trade name?",
    answer:
      "Singapore has no concept of \"doing business as\", where a business trades under a name other than its legal name. To use a trade name, you can either incorporate or register another company or business under that name, or register the trade name as a trademark.",
  },
  {
    question: "Can I use an unregistered trade name on official documents?",
    answer:
      "No. An unregistered trade name cannot be used on any official documents, such as bank account applications, invoices or licence applications. All official documents, including invoices, must show the company or business name and its registration number.",
  },
  {
    question: "Can I get an Employment Pass or work permit on the day I incorporate the company?",
    answer:
      "Not automatically. Employment Pass applications are subject to approval by the Ministry of Manpower (MOM), based on each application.",
  },
  {
    question: "Do I need to be GST registered on incorporation?",
    answer:
      "Only when your sales are set to cross the SGD 1 million threshold. Please speak to our customer service officers for further details.",
  },
  {
    question: "Do you handle GST registration and filing?",
    answer:
      "Yes. We handle GST registration and the quarterly GST returns that follow.",
  },
  {
    question: "Can you help with corporate tax filing?",
    answer:
      "Yes. We are a tax agent approved by IRAS. We file Estimated Chargeable Income (ECI) and the annual corporate tax return (Form C-S/C), and we also handle GST, withholding tax, stamp duty on transfers of shares or property, and personal income tax filing.",
  },
  {
    question: "Is there capital gains tax in Singapore on buying and selling property?",
    answer:
      "There is no capital gains tax, subject to the IRAS \"badges of trade\" tests. If a person is deemed to be trading in properties, gains from selling Singapore property are taxable income. Whether a person is trading depends on individual circumstances.",
  },
  {
    question: "What are the IRAS \"badges of trade\"?",
    answer:
      "IRAS applies these guidelines to the facts of each case to decide whether a person is trading in properties. Examples: how often properties are bought and sold, the reasons for buying and selling, the financial means to hold the property long term, and the holding period (more than five years is normally considered a long-term investment).",
  },
  {
    question: "Can I get credit facilities using real estate owned by my parent company?",
    answer:
      "Credit facilities are mostly approved for Singapore resident-owned companies, on a case-by-case basis depending on the business proposal.",
  },
  {
    question: "Do I need to report a change of registered office address?",
    answer:
      "Yes. Inform MOM (for your EPOL account) and ACRA (filed by the company secretary). IRAS is updated automatically from ACRA. Also update CPF, your bank, and your customers and suppliers.",
  },
  {
    question: "Do you support businesses outside Singapore?",
    answer:
      "Yes. Our clients come from 19 countries. We also advise on compliance requirements in India, and if you need compliance support there, we can provide it through our associates in India.",
  },
  {
    question: "Can I access my documents online?",
    answer:
      "Yes. Clients can sign in to our secure client portal to upload documents, download the files we share, and respond to document requests from our team.",
  },
  {
    question: "How is my data kept secure?",
    answer:
      "We store our data on cloud servers, so it is secure and can be retrieved anytime, anywhere. Clients can also share documents with us through our secure client portal.",
  },
  {
    question: "What are your fees?",
    answer:
      "Fees depend on the scope of work and on whether your directors and shareholders are Singaporean or foreign. Contact us with your requirements and we will send you a quote together with the documents needed.",
  },
  {
    question: "What makes Brindavan different from other accounting firms?",
    answer:
      "Every client of Brindavan has come through referrals, which speaks to the quality and reliability of our work. We provide personal, hands-on service led by our director with over 37 years of experience. You always deal with real people who understand your business context.",
  },
  {
    question: "How do I get started?",
    answer:
      "Simply reach out via our contact page, WhatsApp, or phone. We will understand your requirements, then send you a quote with the documents needed. We offer a free consultation to all new clients.",
  },
];

export const DOWNLOAD_ITEMS: DownloadItem[] = downloadItemsData;

export const COMPLIANCE_DATES: CompliancePeriod[] = [
  {
    fye: "31 December",
    description: "Financial Year Ending 31 December",
    entries: [
      { item: "Estimated Chargeable Income (ECI)", deadline: "31 March", authority: "IRAS" },
      { item: "Corporate Tax Return (Form C-S/C)", deadline: "30 November", authority: "IRAS" },
      { item: "Annual Return (AR)", deadline: "31 July", authority: "ACRA" },
      { item: "AGM (if applicable)", deadline: "30 June", authority: "ACRA" },
    ],
  },
  {
    fye: "31 March",
    description: "Financial Year Ending 31 March",
    entries: [
      { item: "Estimated Chargeable Income (ECI)", deadline: "30 June", authority: "IRAS" },
      { item: "Corporate Tax Return (Form C-S/C)", deadline: "30 November", authority: "IRAS" },
      { item: "Annual Return (AR)", deadline: "31 October", authority: "ACRA" },
      { item: "AGM (if applicable)", deadline: "30 September", authority: "ACRA" },
    ],
  },
  {
    fye: "30 June",
    description: "Financial Year Ending 30 June",
    entries: [
      { item: "Estimated Chargeable Income (ECI)", deadline: "30 September", authority: "IRAS" },
      { item: "Corporate Tax Return (Form C-S/C)", deadline: "30 November", authority: "IRAS" },
      { item: "Annual Return (AR)", deadline: "31 January", authority: "ACRA" },
      { item: "AGM (if applicable)", deadline: "31 December", authority: "ACRA" },
    ],
  },
  {
    fye: "30 September",
    description: "Financial Year Ending 30 September",
    entries: [
      { item: "Estimated Chargeable Income (ECI)", deadline: "31 December", authority: "IRAS" },
      { item: "Corporate Tax Return (Form C-S/C)", deadline: "30 November", authority: "IRAS" },
      { item: "Annual Return (AR)", deadline: "30 April", authority: "ACRA" },
      { item: "AGM (if applicable)", deadline: "31 March", authority: "ACRA" },
    ],
  },
];

// Source: WordPress /clients-verticals-served/ (docs/wordpress-export/pages/clients-verticals-served.md).
// The page renders each entry as a card of pill tags, so the WordPress verticals and
// client countries are carried as two cards. Order and wording follow WordPress
// ("Portuguese" corrected to "Portugal", "Hongkong" to "Hong Kong").
export const INDUSTRIES_SERVED: IndustryVertical[] = [
  {
    name: "Clientele Verticals",
    examples: [
      "Electronics",
      "Shipping",
      "Software",
      "Ecommerce",
      "Medical BPO",
      "EPC",
      "Construction",
      "Electrical Contractors",
      "Traders",
      "F&B",
      "Timber Merchants",
      "Scrap Dealers",
      "Façade Consultants",
      "Media & Digital Content Producers",
      "Polymer Traders",
      "ISO Consultants",
      "Ayurveda Manufacturers & Retailers",
      "Agri Traders",
      "Coal Traders",
      "Router Manufacturers",
      "HR Consultants",
      "Training Consultants",
      "Garment Manufacturers",
      "Drone Manufacturers",
      "Gold & Diamond Merchants",
      "Metro Rail Operators & Consultants",
    ],
  },
  {
    name: "Client Countries",
    examples: [
      "India",
      "Singapore",
      "Dubai",
      "Hong Kong",
      "Vietnam",
      "Sri Lanka",
      "UK",
      "Bahrain",
      "Qatar",
      "Maldives",
      "Australia",
      "Pakistan",
      "Bangladesh",
      "Switzerland",
      "Israel",
      "China",
      "Taiwan",
      "United States of America",
      "Portugal",
    ],
  },
];

// Source: WordPress site-wide stats block (docs/wordpress-export/pages/home.md) and the
// 19 countries listed on /clients-verticals-served/.
export const INDUSTRY_METRICS = {
  countries: { value: 19, label: "Countries Served" },
  experience: { value: 19, suffix: "+", label: "Years of Experience" },
  verticals: { value: 30, suffix: "+", label: "Industry Verticals Served" },
} as const;

// Source: WordPress /projects-handled/ (docs/wordpress-export/pages/projects-handled.md).
// Titles are short labels taken from each WordPress bullet; descriptions keep the
// WordPress facts with light grammar edits. Entries with no extra detail beyond the
// title have an empty description.
export const PROJECTS_HANDLED: ProjectHighlight[] = [
  {
    title: "Propriety Audit Reports to the Parliament of India",
    description:
      "Propriety audit and report submission to the Parliament of India for various industries, including Bharat Electronics, Tungabhadra Steel Products Ltd and Hindustan Machine Tools Ltd.",
    category: "major",
  },
  {
    title: "Head of Finance, Bharat Electronics",
    description:
      "Headed finance for over 10 years at Bharat Electronics, working in all finance and accounts departments: bills, payables and receivables, MIS, costing, budgets, accounts, consolidation, and as Regional Office head for APAC in Singapore.",
    category: "major",
    value: "10+ Years",
  },
  {
    title: "Crane Financing",
    description: "Crane financing of EUR 7 million.",
    category: "major",
    value: "EUR 7M",
  },
  {
    title: "Ship Management Finance",
    description: "Ship management finances for existing ship owners.",
    category: "major",
  },
  {
    title: "Loan Refinancing",
    description: "Transfer of costlier interest-bearing loans to cheaper ones, worth SGD 1.5 million.",
    category: "major",
    value: "SGD 1.5M",
  },
  {
    title: "Debtor Realisation",
    description: "Realisation of USD 1.5 million in debts from a defaulting charterer.",
    category: "major",
    value: "USD 1.5M",
  },
  {
    title: "Chartering Finance Management",
    description: "Management of finance for chartering services throughout a 2-year period.",
    category: "major",
    value: "2 Years",
  },
  {
    title: "Limestone & Gypsum Trade Documentation",
    description: "Trade and documents management for limestone and gypsum worth USD 15 million over 2 years.",
    category: "major",
    value: "USD 15M",
  },
  {
    title: "Bank Guarantee Refund",
    description:
      "Refund of a USD 1 million bank guarantee under the Government of India's EPCG scheme, liaising with the Customs Department in India.",
    category: "major",
    value: "USD 1M",
  },
  {
    title: "Islamic Finance Term Sheet",
    description: "Islamic finance term sheet for USD 20 million for a shipping company.",
    category: "major",
    value: "USD 20M",
  },
  {
    title: "Trade Finance Limits: Shipping Company",
    description: "Facilitated trade finance limits of USD 2 million, which rose to USD 5 million over 2 years.",
    category: "major",
    value: "USD 2M to 5M",
  },
  {
    title: "Trade Finance Limits: Timber Company",
    description: "Facilitated trade finance limits of USD 1.5 million, which rose to USD 12 million over 5 years.",
    category: "major",
    value: "USD 1.5M to 12M",
  },
  {
    title: "Trade Finance Limits: Chemicals Traders",
    description: "Facilitated trade finance limits of USD 3 million for chemicals traders.",
    category: "major",
    value: "USD 3M",
  },
  {
    title: "Asset Financing in Jakarta",
    description: "Financing for assets for a TIN manufacturer in Jakarta.",
    category: "major",
    value: "USD 10M",
  },
  {
    title: "SBLC Financing",
    description: "Financing with an SBLC for an Indian manufacturer.",
    category: "major",
    value: "USD 10M",
  },
  {
    title: "Property Financing",
    description: "SGD 4.5 million financing for a company, secured on the director's property.",
    category: "major",
    value: "SGD 4.5M",
  },
  {
    title: "Partner Dispute Settlements",
    description:
      "Out-of-court settlement of partners' disputes during the closure of projects or companies, and of investment-related issues (2 cases of SGD 100K each).",
    category: "major",
    value: "2 x SGD 100K",
  },
  {
    title: "Ship Finance Negotiations",
    description:
      "A ship finance deal involving over 30 banks. It did not materialise, as Singapore-based banks do not fund shipping in foreign subsidiaries.",
    category: "major",
    value: "30+ Banks",
  },
  {
    title: "Back Office for Computer Networking Companies",
    description:
      "Back-office operations for two major computer networking companies with a turnover of Rs. 70 crore in India, plus a project to strengthen their Singapore operations from USD 1 million to about USD 10 million. Routine work covers submitting LC documents to the bank, order-by-order working capital management, complete banking and logistics operations, and CFO advisory.",
    category: "major",
  },
  {
    title: "Audit Coordination: UK Medical Recruitment Group",
    description:
      "Audit coordination for the Singapore subsidiary of a major UK-based medical recruitment group with operations in Singapore, Australia, South Africa and the Middle East.",
    category: "major",
  },
  {
    title: "Audit Coordination Across Industries",
    description:
      "Audit coordination for a software group of companies, timber companies, a gold and bullion company, a trading company, Ayurveda product manufacturers and others.",
    category: "major",
  },
  {
    title: "Tunnelling Company Turnaround",
    description:
      "CFO advisory services for a tunnelling company in 2021 to turn the company around from the red, pulling it out of a bankruptcy situation.",
    category: "major",
    value: "2021",
  },
  {
    title: "Bharat Electronics Committees",
    description: "Part of several negotiation and implementation committees for various projects at Bharat Electronics.",
    category: "minor",
  },
  {
    title: "Vendor Development",
    description: "",
    category: "minor",
  },
  {
    title: "Logistics Development and Administration",
    description: "",
    category: "minor",
  },
  {
    title: "Purchases Consolidation",
    description: "Purchases consolidation and monitoring for production schedules.",
    category: "minor",
  },
  {
    title: "Port Tender Submissions",
    description: "4 tender submissions at two major ports, each valued at Rs. 50 crore to 150 crore.",
    category: "minor",
    value: "4 Tenders",
  },
  {
    title: "Port Tender Committees",
    description: "Participation in the tender committee of officials at those two ports.",
    category: "minor",
  },
  {
    title: "TAMP Rate Analysis",
    description: "Participation in the analysis and support function that led to the fixing of TAMP rates.",
    category: "minor",
  },
  {
    title: "Annual Accounts and Audit Support",
    description: "Finalisation of annual accounts and assistance in completing audits.",
    category: "minor",
  },
  {
    title: "Bookkeeping and Cash Flow Oversight",
    description:
      "Overseeing bookkeeping, working capital and cash flow management for 4 USD 15 million companies (engineering, chartering and trading) over 3 years.",
    category: "minor",
  },
  {
    title: "Taxation Assignments",
    description: "Tax planning, management of payments, and compliance.",
    category: "minor",
  },
  {
    title: "Unaudited Management Accounts",
    description: "Unaudited management accounts for various clients for over 16 years.",
    category: "minor",
    value: "16+ Years",
  },
  {
    title: "CFO Advisory",
    description: "CFO advisory to business owners.",
    category: "minor",
  },
  {
    title: "Trade Documents and LC Execution",
    description: "Trade documents assistance and LC execution management.",
    category: "minor",
  },
  {
    title: "Logistics Working Capital in Fujairah",
    description:
      "Working capital management for a logistics company in Fujairah, UAE, over 2 years, including arranging Islamic working capital finance.",
    category: "minor",
    value: "2 Years",
  },
];

export const RESOURCES_PAGE_CONTENT = {
  title: "Resources",
  subtitle:
    "Access FAQs, downloadable forms, compliance deadlines, and more to support your business in Singapore.",
  breadcrumbs: [{ label: "Resources" }] as BreadcrumbLink[],
} as const;

export const FAQ_PAGE_CONTENT = {
  title: "Frequently Asked Questions",
  subtitle: "Find answers to common questions about our services, processes, and how we work with clients.",
  breadcrumbs: [
    { label: "Resources", href: "/resources" },
    { label: "FAQ" },
  ] as BreadcrumbLink[],
} as const;

export const DOWNLOADS_PAGE_CONTENT = {
  title: "Downloads",
  subtitle: "Download forms, templates, and checklists commonly used in our client engagements.",
  breadcrumbs: [
    { label: "Resources", href: "/resources" },
    { label: "Downloads" },
  ] as BreadcrumbLink[],
} as const;

export const COMPLIANCE_PAGE_CONTENT = {
  title: "Compliance Dates",
  subtitle: "Key filing deadlines for Singapore companies based on financial year end.",
  breadcrumbs: [
    { label: "Resources", href: "/resources" },
    { label: "Compliance Dates" },
  ] as BreadcrumbLink[],
} as const;

export const INDUSTRIES_PAGE_CONTENT = {
  title: "Industries Served",
  subtitle: "Our clients come from 19 countries and span 30+ industry verticals, from electronics and shipping to F&B and metro rail.",
  breadcrumbs: [
    { label: "Resources", href: "/resources" },
    { label: "Industries Served" },
  ] as BreadcrumbLink[],
} as const;

export const PROJECTS_PAGE_CONTENT = {
  title: "Projects Handled",
  subtitle: "Major and minor assignments handled, from audit and finance leadership to trade finance, CFO advisory and audit coordination.",
  breadcrumbs: [
    { label: "Resources", href: "/resources" },
    { label: "Projects Handled" },
  ] as BreadcrumbLink[],
} as const;

export const RESOURCE_HUB_CARDS = [
  {
    title: "FAQ",
    description: "Answers to common questions about our services and processes.",
    href: "/resources/faq",
    icon: "question",
  },
  {
    title: "Downloads",
    description: "Forms, templates, and checklists for client engagements.",
    href: "/resources/downloads",
    icon: "download",
  },
  {
    title: "Compliance Dates",
    description: "Key filing deadlines based on your financial year end.",
    href: "/resources/compliance-dates",
    icon: "calendar",
  },
  {
    title: "Industries Served",
    description: "Our client verticals and the 19 countries our clients come from.",
    href: "/resources/industries-served",
    icon: "globe",
  },
  {
    title: "Projects Handled",
    description: "Major and minor assignments we have handled.",
    href: "/resources/projects-handled",
    icon: "briefcase",
  },
  {
    title: "Client Portal",
    description: "Secure access for document upload and project tracking.",
    href: "/portal",
    icon: "lock",
  },
] as const;
