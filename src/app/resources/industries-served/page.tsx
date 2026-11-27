import { publicPageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/about/PageHero";
import { DotGrid } from "@/components/ui/DotGrid";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { INDUSTRIES_SERVED, INDUSTRY_METRICS, INDUSTRIES_PAGE_CONTENT } from "@/data/resources";
import { BRAND } from "@/lib/constants";
import { AnimatedNumber } from "@/components/charts/AnimatedNumber";

export const metadata = publicPageMetadata({
  title: "Industries Served",
  description: "Brindavan Accounts supports businesses across 30+ industry verticals in Singapore and 19 countries.",
  path: "/resources/industries-served",
});

export default function IndustriesServedPage() {
  const metrics = [
    { value: INDUSTRY_METRICS.countries.value, suffix: "", label: INDUSTRY_METRICS.countries.label },
    { value: INDUSTRY_METRICS.experience.value, suffix: INDUSTRY_METRICS.experience.suffix, label: INDUSTRY_METRICS.experience.label },
    { value: INDUSTRY_METRICS.verticals.value, suffix: INDUSTRY_METRICS.verticals.suffix, label: INDUSTRY_METRICS.verticals.label },
  ];

  return (
    <main>
      <PageHero
        title={INDUSTRIES_PAGE_CONTENT.title}
        subtitle={INDUSTRIES_PAGE_CONTENT.subtitle}
        breadcrumbs={INDUSTRIES_PAGE_CONTENT.breadcrumbs}
      />

      <section className="section-shell" style={{ background: BRAND.white }}>
        <DotGrid opacity={0.38} color="#D5D5D5" size={28} />
        <div className="section-inner">
          <div className="mb-12 grid gap-5 md:grid-cols-3">
            {metrics.map((m, i) => (
              <ScrollReveal key={m.label} delay={i * 0.08} stiff={70} damp={10}>
                <div className="surface-card" style={{ textAlign: "center" }}>
                  <p
                    className="font-sans font-bold"
                    style={{ fontSize: "clamp(32px, 4vw, 48px)", color: BRAND.accent, lineHeight: 1.1 }}
                  >
                    <AnimatedNumber value={m.value} duration={1600} />
                    {m.suffix}
                  </p>
                  <p className="mt-2 font-sans text-sm text-brand-muted">{m.label}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {INDUSTRIES_SERVED.map((vertical, index) => (
              <ScrollReveal key={vertical.name} delay={index * 0.04} stiff={70} damp={10}>
                <div className="surface-card h-full">
                  <h3 className="font-sans text-lg font-semibold text-brand-dark">{vertical.name}</h3>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 12 }}>
                    {vertical.examples.map((ex) => (
                      <span key={ex} className="pill-tag">
                        {ex}
                      </span>
                    ))}
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
