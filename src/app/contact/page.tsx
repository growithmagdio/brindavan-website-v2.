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
    <main className="relative min-h-screen overflow-hidden px-6 pb-24 pt-[200px]">
      <div aria-hidden className="hero-orb right-[-12%] top-[4%] h-[420px] w-[420px] md:h-[620px] md:w-[620px]" />
      <div className="relative z-[1] mx-auto max-w-page">
        <div className="max-w-5xl">
          <p className="eyebrow enter">Contact Us</p>
          <h1 className="display-lg mt-6 font-sans text-ink">
            <span className="line-mask">
              <span style={{ ["--enter-delay" as string]: "80ms" }}>Let&apos;s talk about your next{" "}</span>
            </span>
            <span className="line-mask">
              <em className="font-serif italic font-normal" style={{ color: BRAND.signal, ["--enter-delay" as string]: "180ms" }}>compliance milestone.</em>
            </span>
          </h1>
          <p className="enter mt-8 max-w-2xl font-sans text-[clamp(18px,1.7vw,23px)] font-medium leading-[1.3] text-brand-muted" style={{ ["--enter-delay" as string]: "300ms" }}>
            Reach out for accounting, tax filing, payroll, or company incorporation support. We&apos;ll get back to you within
            one business day.
          </p>
        </div>

        <div className="mt-20 grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]">
          <ContactForm />

          <aside className="space-y-6">
            <div className="overflow-hidden rounded-card bg-white shadow-lift">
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

            <div className="rounded-card bg-[rgba(120, 88, 192,0.05)] p-8">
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
                className="mt-8 inline-flex w-full items-center justify-center rounded-button bg-ink px-5 py-3.5 font-sans text-sm font-medium tracking-[0.03em] text-white transition hover:-translate-y-0.5 hover:bg-signal-ink"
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
