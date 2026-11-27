# WordPress to Next.js content gap report

- Captured: 2026-10-05 from https://brindavanaccounts.com. The live site runs WordPress with the Avantage theme, Bold Builder and Elementor Pro (header/footer), plus Yoast SEO.
- Compared against the `src/data/*.ts` files and the `src/lib/constants.ts` / `src/lib/contact.ts` files on branch `feature/BRI-34-direct-storage-uploads`.
- Scraped copy is in `pages/*.md` and `posts/*.md`. Images and documents are listed in `media-index.json`.

## 1. Inventory

| Item | Count | Notes |
|---|---|---|
| WP pages (REST `/wp/v2/pages`) | 31 | 24 have public content. 7 are utility pages: `login`, `account`, `projects`, `invoice`, `thank-you`, `client-portal-login`, `blog` (archive) |
| WP posts (REST `/wp/v2/posts`) | **1** | `singapore-the-best-country-to-incorporate-a-new-company`, published 2023-08-12, category "Consultation" |
| Media library | 147 total per `X-WP-Total`, 119 publicly listable | 115 unique URLs indexed. **25 meaningful images downloaded**; the rest are Avantage theme demo or decoration assets |
| Downloadable documents (Document Library Pro) | 8 `.docx` | All 8 already exist in `public/downloads/` and `src/data/download-items.json` |
| Videos | 1 | Bunny Stream video of the Vishwa Maanya award, on `/about-our-director/` |
| Yoast meta descriptions | **0** | No WP page or post sets a meta description. Only some og:descriptions exist, and those for `services` and `blog` are lorem-ipsum placeholder text, so there is no WP SEO copy worth carrying over |

The REST API is open and unauthenticated for pages, posts, media and types. It also exposes the custom post types `product` (WooCommerce, which is empty), `whatsapp-accounts`, `elementor_library` and `fcrm-dummy`.

## 2. Top 10 gaps (prioritised)

1. **Three testimonials on the new site are made up, and the homepage shows only those three.**
   - `src/data/about.ts:213-227` adds "Rachel Lim / TechVenture Pte Ltd", "Arun Mehta / Spice Route Trading" and "David Tan / GreenLeaf Holdings". None of them exist on WP: `pages/testimonials.md` has exactly 4 testimonials.
   - `src/data/homepage.ts:248` uses `TESTIMONIALS.slice(-3)`, so the homepage shows **only the three invented ones**.
   - The 4 real testimonials have also been reworded and embellished (see section 4.3).
   - This is a trust and legal risk for an accounting firm. Remove the invented testimonials, or replace them with real ones that the client approves.
2. **Homepage and company stats do not match WP.**
   - WP shows the same figures everywhere: **100% Client Success, 19+ Years of Experience, 30+ Industry Verticals Served, 200+ USD Million Assignments Value** (`pages/home.md`).
   - `src/data/homepage.ts:64-69` instead claims 37+ years, **500+ businesses served**, 12 service verticals and **99% client retention**.
   - "500+ businesses" does not appear anywhere on WP, yet it is repeated in `homepage.ts:246`, `about.ts:64` (`whyUs.ctaBody`) and `about.ts:134` (`COMPANY.description`).
   - `src/data/resources.ts:159` has `INDUSTRY_METRICS.experience = 15+`, which contradicts both WP (19+) and the rest of the new site.
3. **Published pricing is missing.**
   - WP `/services/company-incorporation/` has a full **"Our Charges"** table in SGD, excluding 9% GST. It covers one-time fees (incorporation 1300/750, nominee director deposit 3000, seal 75, chop 27, compliance check, GST registration) and annual fees (nominee director 4800/6000, registered office 480, named secretary, XBRL/AR, GST returns, tax agent, CoR, strike-off, payroll per head, and so on).
   - Other WP pages also publish prices: `accounting-bookkeeping` (SGD 50 per bank page) and `corporate-secretary` (non-routine work SGD 50-300).
   - `src/data/services.ts` has no pricing at all. The new FAQ answer "What are your fees?" (`homepage.ts:273-275`, `resources.ts:67-70`) says quotes are bespoke, which **contradicts** the published WP prices.
   - The business needs to decide whether to keep publishing prices (and update them) or deliberately drop them.
4. **All 12 service pages are thin, generic rewrites.**
   - `src/data/services.ts:11-156` gives each service a 1-line summary and 3 generic bullets. The WP pages are long-form, specific and useful for SEO. Examples:
     - Company Incorporation: the "With us you can expect" process, a 12-point "Why Singapore" list, and 21 free package inclusions. The "incorporated within one hour of receiving documents" claim is also missing.
     - Corporate Secretary: a checklist for choosing a secretary, free inclusions, and about 15 responsibilities.
     - Nominee Director: eligibility rules, that the nominee is not a bank signatory, termination and deposit refund, licence caveats, the MAS sanctions-list exclusion, and penalties under Companies Act s175/s197/s201.
     - Compliance: post-registration tasks covering licences, registered office hours, Customs CR number, GST registration and CPF.
     - Tax Filing: 8 service types, ECI, withholding tax and stamp duty.
     - Accounting: 15 deliverables, plus "EZ accounting on cloud for 15 years" and XBRL.
     - Payments: links to **bps.sg (Brindavan Payment Services Pte. Ltd.)**, offering virtual cards, gateways and e-wallets.
     - Advisory: valuation through accredited associates, notarisation, and "CFO at one tenth the cost".
     - Errand: 10 errand types, including supply-chain and freight-forwarder coordination.
   - The `ServiceDetail` interface (`services.ts:3-9`) has no fields for long-form sections, pricing tables or package inclusions. A schema extension is needed before this copy can be migrated.
5. **The WP FAQ is missing entirely.**
   - WP `/faq/` has 11 Singapore-specific Q&As: why choose a Pte Ltd (with advantages and disadvantages), custom vs model constitution, whether a foreigner can be a shareholder or director, the local resident director requirement, no need to visit Singapore, capital gains and the IRAS "badges of trade", trade names vs "doing business as", Employment Pass timing, credit facilities, the GST registration threshold of SGD 1M, and change of registered office.
   - **None of these appear in `src/data/resources.ts:40-96` (`FAQ_ITEMS`) or `homepage.ts:255-280` (`HOME_FAQS`).** All the new FAQ entries were newly written.
   - `resources.ts:82-84` still says "We are developing a client portal…", which is out of date now that `/portal` is live.
6. **Compliance dates are incomplete, and some annual-return deadlines are wrong.**
   - WP `/compliance-dates/` has 4 FYE tables with 11 rows each: ECI, tax payment per NOA, accounts finalisation, AGM, annual return, PSMD semi-annual return, Form C/C-S, and the 4 quarterly GST submissions.
   - `src/data/resources.ts:100-141` has only 4 rows per FYE: ECI, Form C-S/C, AR and AGM. It is missing GST, PSMD, NOA payment and accounts finalisation.
   - The new annual-return deadlines are wrong. The new site sets **AR on the same date as the AGM**, i.e. 6 months after FYE: 31 Dec FYE gives AR 30 June, 31 Mar gives 30 Sep, 30 Jun gives 31 Dec, and 30 Sep gives 31 Mar.
   - WP, and ACRA's 7-month rule, put AR **one month after the AGM**: 31 July, 31 Oct, 31 Jan and 30 Apr respectively.
   - The WP tables also have problems of their own: they are pinned to 2024/25 and contain typos such as "30st NOVEMBER". Use them for structure, but re-check the actual dates before go-live.
7. **"Projects Handled" on the new site is invented. WP has a detailed real list.**
   - `src/data/resources.ts:163-213` lists generic or made-up engagements: "Multi-Entity Group Consolidation (5 entities)", "50+ startups", "100+ companies", "transfer pricing". It also relabels the SGD 100K scam recovery from the testimonial as "Trade Finance Recovery".
   - WP `/projects-handled/` lists 23 major and 14 minor real assignments. Examples:
     - EUR 7M crane financing
     - USD 20M Islamic finance term sheet
     - Trade finance limits growing from USD 2M to 5M and from USD 1.5M to 12M
     - USD 10M SBLC financing
     - SGD 4.5M property financing
     - Bharat Electronics audit and finance roles
     - Fujairah logistics working capital
     - A 2021 tunnelling-company turnaround
   - `ProjectHighlight` (`resources.ts:33-38`) can hold this content. Only the data needs replacing.
8. **"Industries Served" is invented. WP lists the actual verticals and countries.**
   - `src/data/resources.ts:143-155` lists 11 generic sectors with made-up examples, such as "Tuition Centres", "Legal Firms" and "Money Changing".
   - WP `/clients-verticals-served/` lists the **26 actual verticals**: Electronics, Shipping, Software, Ecommerce, Medical BPO, EPC, Construction, Electrical Contractors, Traders, F&B, Timber Merchants, Scrap Dealers, Façade Consultants, Media/Digital Content Producers, Polymer Traders, ISO Consultants, Ayurveda Manufacturers, Agri Traders, Coal Traders, Router Manufacturers, HR Consultants, Training Consultants, Garment Manufacturers, Drone Manufacturers, Gold & Diamond Merchants, and Metro Rail Operators.
   - WP also names the **19 client countries**. The new site shows only the count "19" (`resources.ts:158`) without the list.
9. **The director bio is condensed and its numbers are inconsistent.**
   - `src/data/about.ts:80-108` (`DIRECTOR`) is missing:
     - WP's "Clients" and "Strengths and Weaknesses" sections
     - the full Vishwa Maanya award narrative, which mentions accounts, audit, tax, trade finance, cross-border payments, and incorporations in Singapore and Dubai
     - the award ceremony video
     - the Women Entrepreneur award image
     - the **LUMINA / Famposo Global feature**. Its text is transcribed into `pages/about-our-director.md` and covers: CA in 4 countries, CMA in 2, CFA, MBA in Finance and Islamic Finance, IAAS 1987-1996, cleared UPSC 3 times, topped CAT 1986, set up Bharat Electronics' Singapore and Israel offices, MAS-approved funds of USD 500M+, and a cross-border payments platform handling USD 1.5B+.
   - Years of experience conflict: WP says 37 years (main bio), "40-year career" (award text) and 41 years (Lumina). The new site uses 37+.
   - The founding year also conflicts: WP About milestones say 2008, while the Lumina feature says the practice was founded in 2007. The client needs to confirm both numbers.
   - `DIRECTOR.title` is "Founder & Director", but WP uses only "Director".
   - The new photo `public/images/director-jayasri.jpg` is not the WP image `jayasri-web-1.jpg`; both are probably fine.
10. **The company scope has been narrowed, and some offerings and credentials have disappeared.**
    - The WP About page and footer list offerings the new site never mentions: trade finance set-up, working capital and asset finance, **M&A services**, **virtual bank accounts with low fees**, **variable capital companies (VCC) and fund set-up**, **Dubai incorporation through IFZA**, the separate payments entity **Brindavan Payment Services / bps.sg**, EPOL and visa services, and **IPOS/MinLaw registration for PSMD licensing** (from Why Us).
    - `about.ts:137-142` changes the 2023 milestone "Payment Services Company" to "Expanded into payments and business support services".
    - `COMPANY.values` (`about.ts:116-132`) drops the WP value "**Compliance at the heart of our service**".
    - The footer regulatory line "Registered Filing Agent … ACRA FA20153940", the D&B line, the IFZA line and the Global Ready line now appear only as a bullet list on the director page (`about.ts:102-107`). They are missing from the site-wide footer.

## 3. Page-by-page mapping

| WP URL | Export file | New route | Status |
|---|---|---|---|
| `/` | `pages/home.md` | `/` (`homepage.ts`) | Fully rewritten. The WP hero slides ("Grow Your Business", "Delivering Promises", "The Right Solutions"), "Consultancy Excellence" and "19+ Years of Your Trust" copy are gone. Stats differ (gap 2). The Singapore Business Show 2023 banner is out of date and should not be migrated |
| `/about-us/` | `pages/about-us.md` | `/about` (`about.ts` `ABOUT_PAGE_CONTENT.about`, `COMPANY`, `MILESTONES`) | Mission, vision and milestones are mostly kept. The 14-item service list is missing (gap 10). The `business-outlook-award-1.jpg` award image is not used |
| `/about-our-director/` | `pages/about-our-director.md` | `/about/director` (`DIRECTOR`) | Condensed (gap 9) |
| `/why-customers-prefers-us/` | `pages/why-customers-prefers-us.md` | `/about/why-us` (`DIFFERENTIATORS`) | All 9 points are present but reworded. WP's "24/7 phone availability, no waiting time" is softened to "Responsive Client Access". The IPOS/MinLaw PSMD line and the EPOL, visa and logistics specifics are dropped |
| `/testimonials/` | `pages/testimonials.md` | `/about/testimonials` (`TESTIMONIALS`) | 4 real testimonials (reworded) plus 3 invented ones (gap 1) |
| `/clients-verticals-served/` | `pages/clients-verticals-served.md` | `/resources/industries-served` | Invented content (gap 8) |
| `/projects-handled/` | `pages/projects-handled.md` | `/resources/projects-handled` | Invented content (gap 7) |
| `/services/` | `pages/services.md` | `/services` (`SERVICES_PAGE_CONTENT`, `SERVICE_CATALOG`) | OK. The one-liners differ from WP's card blurbs |
| `/services/*` (12 pages) | `pages/<slug>.md` | `/services/[slug]` (`SERVICE_DETAILS`) | All 12 slugs match. The content is thin (gaps 3 and 4) |
| `/compliance-dates/` | `pages/compliance-dates.md` | `/resources/compliance-dates` | Incomplete, with wrong AR dates (gap 6). The WP greeting block with full contact details is not needed |
| `/faq/` | `pages/faq.md` | `/resources/faq` | WP Q&As are missing (gap 5) |
| `/downloads/` | `pages/downloads.md` | `/resources/downloads` | All 8 documents are present. WP title "Dirctor Interest" (typo) was correctly renamed. The WP per-document pages `/document/<slug>/` (8 URLs) are **not** in the `next.config.mjs` redirects and will 404 after cutover |
| `/contact-us/` | `pages/contact-us.md` | `/contact` (`src/lib/contact.ts`) | Contact details match (see 4.4). The form fields differ (see 4.4) |
| `/blog/`, the post | `pages/blog.md`, `posts/…md` | `/blog`, `/blog/[slug]` (`blog.ts`) | See section 5. `/category/consultation/` is not redirected |
| `/client-portal-login/`, `/login/`, `/account/`, `/projects/`, `/invoice/` | stub files | `/portal` | No content. Already redirected (`[pm]` / `[pm_invoice]` are WP Project Manager shortcodes) |
| `/thank-you/` | `pages/thank-you.md` | redirects to `/contact` | No content |

**No WP content page lacks a new route.** The new site also adds pages that WP never had: `/resources` (hub), `/design-system`, and the portal.

Navigation: WP groups "Clients & Projects" (Clients & Verticals Served, Projects Handled) at the top level. `src/lib/navigation.ts` calls this group "Portfolio", which is cosmetic. WP's "Resources" menu item links to "Important Compliance Dates" first. See `pages/_site-chrome.md`.

## 4. Copy differences in detail

### 4.1 Homepage (`src/data/homepage.ts`)

| Field | New | WP |
|---|---|---|
| `HOME_HERO.badge` (l.48) | "Trusted Since 2008 in Singapore" | Hero slides say "We Want You To Succeed / Grow Your Business", "Ensuring Business Compliances / Delivering Promises" and "Totally Commited / The Right Solutions". The "since 2008" year is consistent with About |
| `HOME_STATS` (l.64-69) | 37+ yrs / 500+ businesses / 12 verticals / 99% retention | 100% Client Success / 19+ Years / 30+ Industry Verticals / 200+ USD Million Assignments Value |
| `HOME_ABOUT.directorSummary` (l.78) | "37+ Years in Audit, Finance & Consulting" | 37 years (bio), 40 years (award text), 41 years (Lumina) |
| `HOME_TESTIMONIALS` (l.244-253) | "Trusted by 500+ businesses", shows the 3 invented testimonials | 4 real testimonials |
| `HOME_FAQS` (l.255-280) | 6 new Q&As | None of these exist on WP. The WP FAQ is in `pages/faq.md` |
| Accreditations (l.100-185) | SCTP, ISCA, ICMAI, CPA Australia + ACRA, IRAS | **Same 6 logos** on WP. The repo logos in `public/images/accreditations/` are higher-res versions, so no gap here |
| Positioning | Not mentioned | WP repeatedly says "one-stop solution that offers **24/7** services", including "outsourced financial controllers" and "variable capital companies/funds" |

### 4.2 About / Director (`src/data/about.ts`)

- `MILESTONES` (l.137-142): 2008, 2015 and 2016 match WP. WP gives 2023 as "**Payment Services Company**", which is more specific than the new label.
- `COMPANY.mission` and `vision` (l.112-115): these match WP. WP also has a second mission line, "Trusted corporate services partner", which is missing.
- `COMPANY.values` (l.116-132): WP has two values, "Transparent, no hidden costs or agenda" and "Compliance at the heart of our service". The new site has Transparency, Dedication and Personal Touch, so compliance has been dropped.
- `DIRECTOR.award.body` (l.91): matches WP (9 Nov 2024, Karnataka Press Club Council with Kannada Sangha).
- `DIRECTOR.expertise`: consistent with WP.
- `DIRECTOR.memberships` (l.102-107): these are firm credentials taken from the WP footer, not personal memberships. The director's personal credentials (CA ×4, CMA ×2, CFA, MBA, ex-IAAS) are only in the Lumina images.

### 4.3 Testimonials (`about.ts:192-228` vs `pages/testimonials.md`)

| # | WP text (verbatim) | New text |
|---|---|---|
| 1 | Mr. Kiran: "We switched from a very top firm in Singapore to Brindavan. WE are satisfied with the personal touch of Ms. Jayasri in addressing our concerns." | Adds "have not looked back", "unmatched" and "They truly care about our business" |
| 2 | Zurong Global: "We were given Banking support from Brindavan timely so that we could carry on our business." | Adds "industry connections made all the difference" |
| 3 | Mr. Mukesh Sharma: "We were given trade finance support timely to increase our business timely that we increase 4 fold between 2011-2016." | Adds "instrumental partners in our growth story" |
| 4 | Ms. Adrian, Technobind Solutions: "We got back SGD 100,000 transferred wrongly by us to a scammer. Jayasri interfered and got us the funds in 2019 in an hours' time." | Drops "Ms." and the year 2019, and adds "saved our company from a major loss" |
| 5-7 | **Not on WP** | Rachel Lim, Arun Mehta, David Tan (invented) |

Recommendation: use the WP wording, lightly tidied for grammar and approved by the client, and keep the honorifics.

### 4.4 Contact details

| Item | WP | New | Status |
|---|---|---|---|
| Address | 8 Ubi Road 2, Zervex, #08-10, Singapore 408538 | `src/lib/contact.ts:17` is the same | OK |
| Office phone | +65 6443 6635 | `contact.ts:14` is the same | OK |
| Mobile / WhatsApp | +65 8139 8215 (WhatsApp widget, always on) | `contact.ts:15-16` is the same | OK |
| Email | ceo@brindavanaccounts.com | `contact.ts:13` is the same | OK |
| Stale constant | n/a | `src/lib/constants.ts:13-14` `CONTACT.phone` / `CONTACT.email = "info@brindavanaccounts.com"` | `info@` does not appear anywhere on WP. Only `CONTACT.whatsapp` is used (Footer.tsx:95), but the stale email is easy to wire up by mistake. Fix it or delete it |
| Social links | Facebook, Twitter, YouTube and Instagram icons, **all without hrefs** | None | OK, nothing to migrate unless the client provides real URLs |
| Contact form fields | Name*, Email*, Mobile*, Company Name, Country, service-interest checkboxes (Incorporation, Accounting, Payroll, HR, Immigration, Taxation, Secretarial, Banking), Message, Subscribe | Name, Email, Phone (optional), Subject (General / Company Incorporation / Tax Filing / GST / Payroll / Other), Message (`contact.ts:1-8`) | The new form drops Company Name, Country and the Accounting, HR, Immigration, Secretarial and Banking interests. WP makes Mobile required; the new form makes Phone optional |

### 4.5 Why Us (`about.ts:144-190`)

- "24/7 phone availability… There is no waiting time" became "Responsive Client Access". This looks like a deliberate softening; confirm it with the client.
- The "One-stop solutions" item drops "EPOL services" and "registered with IPOS/Min Law for PSMD licensing".
- "Cloud-based data storage" is kept.

## 5. Blog (migration on hold, inventory only)

There is **1 published post**. Category and archive pages contain only that post.

| Field | WP | `src/data/blog.ts:14-43` |
|---|---|---|
| Title | "Singapore – The Best Country to incorporate a new company" | "Singapore: The Best Country to Incorporate a New Company" |
| Slug | `singapore-the-best-country-to-incorporate-a-new-company` | same (redirect OK) |
| Date | published **2023-08-12**, modified 2024-05-02 | `2024-06-15` (matches neither) |
| Category | Consultation | Company Incorporation |
| Author | WP user "administrator" | "Brindavan Accounts" |
| Featured image | `bgn-404.jpg`, the theme's generic 404 background (a stock photo) | none |
| Body | about 500 words: tax structure, government policies, tax benefits, conclusion, contact CTA | A **completely different** 9-paragraph article with 6 highlights |

The WP article contains **factual errors** that should not be migrated verbatim:

- "0% tax rate on first S$100,000 for three years"
- "deduct up to 400% of R&D"
- "0% tax rate on export profits"
- "no dividend taxes" presented as a company benefit

The new rewrite is more accurate. When BRI-26 resumes, decide whether to keep the rewrite (fix its date and category) or restore the original. No other posts, drafts or tags are publicly visible.

## 6. Media notes

See `media-index.json` for the full list.

- **Downloaded (25 files):**
  - Brand: logos and icons (`blm-logo-web.png`, which is byte-identical to `public/images/logo.png`; `blm-logo-small.png`; `brindavan-logo*.png`; `blm-icon.jpg`; `icon.png`; and `cropped-blm-icon.jpg`, the live favicon)
  - Director: `jayasri-web-1.jpg`, `women-entrepreneur-award-3.jpg`, `Jayasri-Vishwa-Kannada-Habba-2024.jpg`, and the 2 Lumina pages
  - Awards and events: `business-outlook-award-1.jpg`, `17-Anniversary.jpg`, `exhibition-aug-24-02.jpg`, `singapore-event-2023.jpg`
  - Accreditation logos at 250×100, lower-res than the repo's
  - `outsourced-cfo-1.png` and `outsourced-cfo-2.jpg`
  - The post's featured image
- **No client logos exist on WP.** The services page has 4 empty image-link titles ("PST Global", "Pongal Venture", "Mahadushi Components", "LOCAD") that may be client names. They are not visible on the site; confirm with the client before using them.
- People images in the media library (`img-people-0x.png`, titled "Rachel Atkinson", "Jason Saunders", "Liam Niller") are **theme demo stock**, not staff.
- The new site does not use: the Women Entrepreneur award, the Business Outlook award, the 17th anniversary badge, the exhibition photo, the award video, or the Lumina feature.

## 7. Suggested follow-up tickets

1. Remove the invented testimonials, restore the real wording, and fix `HOME_TESTIMONIALS`. (Blocker for go-live.)
2. Reconcile the stats with the client: 19+ vs 37+ years, 500+ businesses, 99% retention, and the 15+ value in `INDUSTRY_METRICS`.
3. Replace `PROJECTS_HANDLED` and `INDUSTRIES_SERVED` with the real WP lists.
4. Port the WP FAQ into `FAQ_ITEMS` and remove the stale "developing a client portal" answer.
5. Extend `ServiceDetail` to hold long-form sections and pricing, port the service copy, and get a pricing decision.
6. Fix the compliance-dates AR deadlines and add the GST, PSMD, NOA and accounts-finalisation rows.
7. Extend the director bio with Lumina facts once the client confirms 37/40/41 years and the 2007/2008 founding year.
8. Add the footer regulatory lines (ACRA FA20153940, D&B, IFZA, Global Ready) and the missing offerings (VCC, Dubai/IFZA, bps.sg).
9. Add redirects for `/document/*` and `/category/*`, and delete `CONTACT.email`/`CONTACT.phone` from `constants.ts`.
