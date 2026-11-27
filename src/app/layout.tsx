import type { Metadata } from "next";
import { DM_Sans, DM_Serif_Display } from "next/font/google";
import Script from "next/script";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { getPublicSiteUrl } from "@/lib/env";
import { organizationJsonLd } from "@/lib/structured-data";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const dmSerif = DM_Serif_Display({
  weight: ["400"],
  subsets: ["latin"],
  variable: "--font-dm-serif",
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getPublicSiteUrl()),
  title: {
    default: "Brindavan Accounts — Accounting, Tax & Compliance in Singapore",
    template: "%s | Brindavan Accounts",
  },
  description:
    "Brindavan Accounts handles your accounting, tax filing, company incorporation, and compliance — so you can focus on growing your business in Singapore.",
  openGraph: {
    title: "Brindavan Accounts — Accounting, Tax & Compliance in Singapore",
    description:
      "Accounting, tax filing, company incorporation, and compliance services in Singapore since 2008, for clients from 19 countries.",
    url: getPublicSiteUrl(),
    siteName: "Brindavan Accounts",
    locale: "en_SG",
    type: "website",
    images: [
      {
        url: "/images/logo.png",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationSchema = organizationJsonLd();

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      </head>
      <body className={`${dmSans.variable} ${dmSerif.variable} font-sans antialiased`}>
        <Script
          defer
          data-domain="brindavanaccounts.com"
          src="https://plausible.io/js/script.js"
          strategy="afterInteractive"
        />
        <Nav />
        {children}
        <Footer />
      </body>
    </html>
  );
}
