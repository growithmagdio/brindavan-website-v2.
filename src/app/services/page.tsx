import { publicPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { DotGrid } from "@/components/ui/DotGrid";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { SERVICES_PAGE_CONTENT } from "@/data/homepage";
import { SERVICE_DETAILS } from "@/data/services";
import { BRAND } from "@/lib/constants";

export const metadata = publicPageMetadata({
  title: "Services",
  description: "Explore our full suite of accounting, tax, incorporation, and compliance services in Singapore.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <main>
      <section
        style={{
          background: BRAND.accentBg,
          padding: "140px 24px 72px",
          textAlign: "center",
        }}
      >
        <div style={{ maxWidth: 780, margin: "0 auto" }}>
          <p className="eyebrow justify-center">Services</p>
          <h1 className="mt-5 section-title">{SERVICES_PAGE_CONTENT.title}</h1>
          <p className="section-copy mt-6">{SERVICES_PAGE_CONTENT.subtitle}</p>
          <p className="mx-auto mt-5 max-w-2xl font-sans text-sm leading-7 text-brand-muted">
            {SERVICES_PAGE_CONTENT.intro}
          </p>
        </div>
      </section>

      <section className="section-shell" style={{ background: BRAND.white }}>
        <DotGrid opacity={0.38} color="#D5D5D5" size={28} />
        <div className="section-inner">
          <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">Service Directory</p>
              <h2 className="section-title mt-4">Choose the service line that matches the support your business needs.</h2>
            </div>
            <p className="max-w-xl font-sans text-sm leading-7 text-brand-muted">{SERVICES_PAGE_CONTENT.note}</p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {SERVICE_DETAILS.map((service, index) => (
              <ScrollReveal key={service.title} delay={index * 0.05} stiff={70} damp={10}>
                <Link
                  href={`/services/${service.slug}`}
                  className="surface-card block h-full"
                  style={{
                    borderColor: BRAND.accentBorder,
                    background: index % 4 === 0 ? `linear-gradient(180deg, ${BRAND.accentBg}, white)` : BRAND.white,
                    textDecoration: "none",
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 14,
                      background: BRAND.accentBg,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: 18,
                    }}
                  >
                    <span className="font-sans text-sm font-semibold text-brand-accent">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="font-sans text-xl font-semibold text-brand-dark">{service.title}</h3>
                  <p className="mt-4 font-sans text-[15px] leading-7 text-brand-muted">{service.shortDescription}</p>
                  <span className="mt-6 inline-flex items-center gap-2 font-sans text-sm font-semibold text-brand-accent">
                    View service details
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                      <path d="M3 8h10M9 4l4 4-4 4" stroke={BRAND.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </Link>
              </ScrollReveal>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link href={SERVICES_PAGE_CONTENT.cta.href} className="cta-primary">
              {SERVICES_PAGE_CONTENT.cta.label}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
