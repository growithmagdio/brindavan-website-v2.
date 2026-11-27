import { publicPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { CONTACT_PAGE_DETAILS } from "@/lib/contact";
import { BRAND } from "@/lib/constants";

export const metadata = publicPageMetadata({
  title: "Contact",
  description: "Get in touch with Brindavan Accounts for accounting, tax, and compliance services in Singapore.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <main className="min-h-screen px-6 pb-24 pt-40">
      <div className="mx-auto max-w-screen-content">
        <div className="max-w-3xl">
          <p className="eyebrow">Contact Us</p>
          <h1 className="mt-4 font-sans font-bold text-brand-dark" style={{ fontSize: "clamp(28px,4vw,46px)", lineHeight: 1.15 }}>
            Let&apos;s talk about your next{" "}
            <em className="font-serif italic font-normal" style={{ color: BRAND.accent }}>compliance milestone.</em>
          </h1>
          <p className="mt-6 max-w-2xl font-sans text-lg leading-8 text-brand-muted">
            Reach out for accounting, tax filing, payroll, or company incorporation support. We&apos;ll get back to you within
            one business day.
          </p>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]">
          <ContactForm />

          <aside className="space-y-6">
            <div className="overflow-hidden rounded-3xl border border-brand-accent-border bg-white shadow-card">
              <iframe
                title="Brindavan Accounts office location"
                src={CONTACT_PAGE_DETAILS.mapEmbedSrc}
                width="100%"
                height="300"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <div className="rounded-3xl border border-brand-accent-border bg-white p-8 shadow-card">
              <h2 className="font-sans text-xl font-semibold text-brand-dark">Office Details</h2>
              <div className="mt-6 space-y-5 font-sans text-sm leading-7 text-brand-muted">
                <div>
                  <p className="font-semibold text-brand-dark">Email</p>
                  <a className="text-brand-accent hover:underline" href={`mailto:${CONTACT_PAGE_DETAILS.email}`}>
                    {CONTACT_PAGE_DETAILS.email}
                  </a>
                </div>

                <div>
                  <p className="font-semibold text-brand-dark">Phone</p>
                  <a className="text-brand-accent hover:underline" href={`tel:${CONTACT_PAGE_DETAILS.officePhone.replace(/\s+/g, "")}`}>
                    {CONTACT_PAGE_DETAILS.officePhone}
                  </a>
                </div>

                <div>
                  <p className="font-semibold text-brand-dark">Address</p>
                  <p>{CONTACT_PAGE_DETAILS.addressLines.join(", ")}</p>
                </div>
              </div>

              <Link
                href={CONTACT_PAGE_DETAILS.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-[#1A7F4B] px-5 py-3 font-sans text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:brightness-95"
              >
                WhatsApp Us
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
