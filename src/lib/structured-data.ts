import { CONTACT_PAGE_DETAILS } from "@/lib/contact";
import { getPublicSiteUrl } from "@/lib/env";

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "AccountingService",
    name: "Brindavan Accounts",
    url: getPublicSiteUrl(),
    telephone: CONTACT_PAGE_DETAILS.officePhone,
    email: CONTACT_PAGE_DETAILS.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: CONTACT_PAGE_DETAILS.addressLines.slice(0, 2).join(", "),
      addressLocality: "Singapore",
      addressCountry: "SG",
      postalCode: "408538",
    },
  };
}
