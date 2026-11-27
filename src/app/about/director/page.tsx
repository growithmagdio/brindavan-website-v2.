import { publicPageMetadata } from "@/lib/seo";
import Image from "next/image";
import { PageHero } from "@/components/about/PageHero";
import { DotGrid } from "@/components/ui/DotGrid";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { ABOUT_PAGE_CONTENT, DIRECTOR } from "@/data/about";
import { BRAND } from "@/lib/constants";

export const metadata = publicPageMetadata({
  title: "About Our Director",
  description: "Meet Jayasri of Brindavan Accounts, bringing 37+ years of experience across audit, finance, and consulting.",
  path: "/about/director",
});

export default function DirectorPage() {
  const copy = ABOUT_PAGE_CONTENT.director;

  return (
    <main>
      <PageHero title={copy.title} subtitle={copy.subtitle} breadcrumbs={copy.breadcrumbs} />

      <section className="section-shell" style={{ background: BRAND.white }}>
        <DotGrid opacity={0.4} color="#D5D5D5" size={28} />
        <div className="section-inner grid gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:items-start">
          <ScrollReveal delay={0.08} dir="left" stiff={65} damp={10}>
            <div
              style={{
                borderRadius: 24,
                overflow: "hidden",
                border: `3px solid ${BRAND.accentBorder}`,
                boxShadow: "0 20px 60px rgba(107,63,160,0.1)",
                maxWidth: 460,
                margin: "0 auto",
              }}
            >
              <Image
                src={DIRECTOR.photo}
                alt={`${DIRECTOR.name} — Director of Brindavan Accounts`}
                width={460}
                height={560}
                style={{ width: "100%", height: "auto", display: "block", objectFit: "cover" }}
              />
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.16} dir="right" stiff={65} damp={10}>
            <div className="surface-card">
              <p className="eyebrow">Leadership</p>
              <h2 className="mt-4 font-sans text-4xl font-bold text-brand-dark">{DIRECTOR.name}</h2>
              <p className="mt-2 font-sans text-base font-medium text-brand-accent">{DIRECTOR.title}</p>
              <div className="mt-6 space-y-4">
                {DIRECTOR.bio.map((paragraph) => (
                  <p key={paragraph} className="font-sans text-[15px] leading-7 text-brand-muted">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            <div className="mt-5 surface-card-soft">
              <p className="eyebrow">Recognition</p>
              <h3 className="mt-4 font-sans text-xl font-semibold text-brand-dark">{DIRECTOR.award.title}</h3>
              <p className="mt-2 font-sans text-sm leading-7 text-brand-muted">{DIRECTOR.award.body}</p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section className="section-shell" style={{ background: BRAND.lightBg }}>
        <div className="section-inner grid gap-5 lg:grid-cols-2">
          <ScrollReveal>
            <div className="surface-card h-full">
              <p className="eyebrow">{copy.expertiseHeading}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                {DIRECTOR.expertise.map((area) => (
                  <span key={area} className="pill-tag">
                    {area}
                  </span>
                ))}
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.12}>
            <div className="surface-card h-full">
              <p className="eyebrow">{copy.membershipsHeading}</p>
              <div className="mt-6 space-y-4">
                {DIRECTOR.memberships.map((membership) => (
                  <div key={membership} className="rounded-2xl border border-brand-accent-border bg-brand-accent-bg/70 px-4 py-4">
                    <p className="font-sans text-[15px] leading-7 text-brand-dark">{membership}</p>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </main>
  );
}
