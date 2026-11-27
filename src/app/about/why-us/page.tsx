import { publicPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { PageHero } from "@/components/about/PageHero";
import { DotGrid } from "@/components/ui/DotGrid";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { ABOUT_PAGE_CONTENT, DIFFERENTIATORS } from "@/data/about";
import { BRAND } from "@/lib/constants";

export const metadata = publicPageMetadata({
  title: "Why Customers Prefer Us",
  description: "See why businesses choose Brindavan Accounts for transparent, personal, and dependable accounting and compliance support in Singapore.",
  path: "/about/why-us",
});

const icons = [
  <svg key="0" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>,
  <svg key="1" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5"><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" /></svg>,
  <svg key="2" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" /></svg>,
  <svg key="3" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" /></svg>,
  <svg key="4" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>,
  <svg key="5" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" /></svg>,
  <svg key="6" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" /></svg>,
  <svg key="7" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>,
  <svg key="8" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5"><path d="M18 10h-1.26A8 8 0 109 20h9a5 5 0 000-10z" /></svg>,
];

export default function WhyUsPage() {
  const copy = ABOUT_PAGE_CONTENT.whyUs;

  return (
    <main>
      <PageHero title={copy.title} subtitle={copy.subtitle} breadcrumbs={copy.breadcrumbs} />

      <section className="section-shell" style={{ background: BRAND.white }}>
        <DotGrid opacity={0.4} color="#D5D5D5" size={28} />
        <div className="section-inner">
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {DIFFERENTIATORS.map((item, index) => (
              <ScrollReveal key={item.title} delay={index * 0.06} stiff={70} damp={10}>
                <div className="surface-card h-full">
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 14,
                      background: BRAND.accentBg,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: 18,
                    }}
                  >
                    {icons[index]}
                  </div>
                  <h3 className="font-sans text-xl font-semibold text-brand-dark">{item.title}</h3>
                  <p className="mt-3 font-sans text-[15px] leading-7 text-brand-muted">{item.description}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-shell pt-0" style={{ background: BRAND.white }}>
        <ScrollReveal dir="scale" stiff={75} damp={11}>
          <div
            style={{
              maxWidth: 820,
              margin: "0 auto",
              background: `linear-gradient(135deg, ${BRAND.accent} 0%, #4A2580 100%)`,
              borderRadius: 28,
              padding: "clamp(40px, 5vw, 64px)",
              textAlign: "center",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.08) 1.2px, transparent 1.2px)",
                backgroundSize: "24px 24px",
              }}
            />
            <div style={{ position: "relative", zIndex: 1 }}>
              <h2 className="font-sans text-[clamp(22px,3.5vw,32px)] font-bold text-white">{copy.ctaTitle}</h2>
              <p className="mx-auto mt-4 max-w-xl font-sans text-base leading-7 text-white/75">{copy.ctaBody}</p>
              <Link href={copy.cta.href} className="mt-8 inline-flex rounded-full bg-white px-8 py-3.5 font-sans text-sm font-semibold text-brand-accent no-underline">
                {copy.cta.label}
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </main>
  );
}
