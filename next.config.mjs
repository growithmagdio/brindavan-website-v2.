/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "brindavanaccounts.com",
        pathname: "/wp-content/uploads/**",
      },
    ],
  },
  async headers() {
    return ["/portal/:path*", "/auth/:path*"].map((source) => ({
      source,
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    }));
  },
  async redirects() {
    // Next normalizes trailing slashes before these permanent redirects.
    // /projects was the WordPress client-project workspace; send clients to the portal.
    // Preserve the exact historical spelling/case of WordPress attachment URLs.
    return [
      { source: "/about-us", destination: "/about", permanent: true },
      { source: "/about-our-director", destination: "/about/director", permanent: true },
      { source: "/why-customers-prefers-us", destination: "/about/why-us", permanent: true },
      { source: "/testimonials", destination: "/about/testimonials", permanent: true },
      { source: "/contact-us", destination: "/contact", permanent: true },
      { source: "/faq", destination: "/resources/faq", permanent: true },
      { source: "/downloads", destination: "/resources/downloads", permanent: true },
      { source: "/compliance-dates", destination: "/resources/compliance-dates", permanent: true },
      { source: "/clients-verticals-served", destination: "/resources/industries-served", permanent: true },
      { source: "/projects-handled", destination: "/resources/projects-handled", permanent: true },
      { source: "/client-portal-login", destination: "/portal", permanent: true },
      { source: "/invoice", destination: "/portal", permanent: true },
      { source: "/projects", destination: "/portal", permanent: true },
      { source: "/account", destination: "/portal", permanent: true },
      { source: "/login", destination: "/portal", permanent: true },
      { source: "/singapore-the-best-country-to-incorporate-a-new-company", destination: "/blog/singapore-the-best-country-to-incorporate-a-new-company", permanent: true },
      { source: "/accounting-bookkeeping", destination: "/services/accounting-bookkeeping", permanent: true },
      { source: "/advisory", destination: "/services/advisory", permanent: true },
      { source: "/audit-co-ordination", destination: "/services/audit-co-ordination", permanent: true },
      { source: "/company-incorporation", destination: "/services/company-incorporation", permanent: true },
      { source: "/compliance", destination: "/services/compliance", permanent: true },
      { source: "/corporate-secretary", destination: "/services/corporate-secretary", permanent: true },
      { source: "/payroll", destination: "/services/payroll", permanent: true },
      { source: "/tax-filing", destination: "/services/tax-filing", permanent: true },
      { source: "/outsourced-cfo", destination: "/services/outsourced-cfo", permanent: true },
      { source: "/nominee-director", destination: "/services/nominee-director", permanent: true },
      { source: "/payments", destination: "/services/payments", permanent: true },
      { source: "/errand", destination: "/services/errand", permanent: true },
      { source: "/feed", destination: "/", permanent: true },
      { source: "/wp-admin", destination: "/portal", permanent: true },
      { source: "/wp-login.php", destination: "/portal", permanent: true },
      { source: "/thank-you", destination: "/contact", permanent: true },
      { source: "/services/audit-coordination", destination: "/services/audit-co-ordination", permanent: true },
      { source: "/sitemap_index.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/wp-sitemap.xml", destination: "/sitemap.xml", permanent: true },
      // Document Library Pro per-document pages and the only blog category archive.
      { source: "/document/enhanced-due-diligence-high-risk", destination: "/resources/downloads", permanent: true },
      { source: "/document/form-45", destination: "/resources/downloads", permanent: true },
      { source: "/document/kyc-new", destination: "/resources/downloads", permanent: true },
      { source: "/document/risk-assessment-form", destination: "/resources/downloads", permanent: true },
      { source: "/document/account-opening-questionnaire", destination: "/resources/downloads", permanent: true },
      { source: "/document/annexure-c-version-2-3-acra", destination: "/resources/downloads", permanent: true },
      { source: "/document/dirctor-interest", destination: "/resources/downloads", permanent: true },
      { source: "/document/customer-kyc-form", destination: "/resources/downloads", permanent: true },
      { source: "/category/consultation", destination: "/blog", permanent: true },
      { source: "/wp-content/uploads/Enhanced-Due-Diligence-HIgh-Risk.docx", destination: "/downloads/Enhanced-Due-Diligence-High-Risk.docx", permanent: true },
      { source: "/wp-content/uploads/Form-45.docx", destination: "/downloads/Form-45.docx", permanent: true },
      { source: "/wp-content/uploads/KYC-New.docx", destination: "/downloads/KYC-New.docx", permanent: true },
      { source: "/wp-content/uploads/risk-assessment-form.docx", destination: "/downloads/Risk-Assessment-Form.docx", permanent: true },
      { source: "/wp-content/uploads/Account-Opening-Questionnaire.docx", destination: "/downloads/Account-Opening-Questionnaire.docx", permanent: true },
      { source: "/wp-content/uploads/Annexure-C-Version-2.3-ACRA.docx", destination: "/downloads/Annexure-C-Version-2.3-ACRA.docx", permanent: true },
      { source: "/wp-content/uploads/Dirctor-Interest.docx", destination: "/downloads/Director-Interest.docx", permanent: true },
      { source: "/wp-content/uploads/Customer-KYC-Form.docx", destination: "/downloads/Customer-KYC-Form.docx", permanent: true },
    ];
  },
};

export default nextConfig;
