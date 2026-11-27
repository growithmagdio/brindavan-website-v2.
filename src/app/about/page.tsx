import { publicPageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/about/PageHero";
import { DotGrid } from "@/components/ui/DotGrid";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { ABOUT_PAGE_CONTENT, COMPANY, DIRECTOR, MILESTONES } from "@/data/about";
import { BRAND } from "@/lib/constants";

export const metadata = publicPageMetadata({
  title: "About Us",
  description: "Brindavan Accounts is a trusted accounting, tax, and compliance partner in Singapore, supporting clients from 19 countries since 2008.",
  path: "/about",
});

const valueIcons = [
  <svg key="transparency" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>,
  <svg key="dedication" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5">
    <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
  </svg>,
  <svg key="personal" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5">
    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
  </svg>,
];

export default function AboutPage() {
  const copy = ABOUT_PAGE_CONTENT.about;

  return (
    <main>
      <PageHero title={copy.title} subtitle={copy.subtitle} breadcrumbs={copy.breadcrumbs} />

      <section className="section-shell" style={{ background: BRAND.white }}>
        <DotGrid opacity={0.4} color="#D5D5D5" size={28} />
        <div className="section-inner max-w-prose">
          <ScrollReveal>
            <div className="text-center">
              <p className="eyebrow justify-center">{copy.storyEyebrow}</p>
              <h2 className="section-title mt-5">
                {copy.storyTitlePrefix}{" "}
                <em className="font-serif italic font-normal text-brand-accent">{copy.storyTitleEmphasis}</em>
              </h2>
              <p className="section-copy mx-auto mt-6 max-w-3xl">{COMPANY.description}</p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section className="section-shell" style={{ background: BRAND.lightBg }}>
        <div className="section-inner">
          <ScrollReveal>
            <div className="text-center">
              <h2 className="section-title">
                {copy.valuesHeadingPrefix}{" "}
                <em className="font-serif italic font-normal text-brand-accent">{copy.valuesHeadingEmphasis}</em>{" "}
                {copy.valuesHeadingSuffix}
              </h2>
            </div>
          </ScrollReveal>

          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            <ScrollReveal delay={0.08}>
              <div className="surface-card h-full">
                <p className="eyebrow">Mission</p>
                <p className="mt-4 font-sans text-lg leading-8 text-brand-dark">&ldquo;{COMPANY.mission}&rdquo;</p>
              </div>
            </ScrollReveal>
            <ScrollReveal delay={0.16}>
              <div className="surface-card h-full">
                <p className="eyebrow">Vision</p>
                <p className="mt-4 font-sans text-lg leading-8 text-brand-dark">&ldquo;{COMPANY.vision}&rdquo;</p>
              </div>
            </ScrollReveal>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {COMPANY.values.map((value, index) => (
              <ScrollReveal key={value.title} delay={0.18 + index * 0.08}>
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
                    {valueIcons[index]}
                  </div>
                  <h3 className="font-sans text-xl font-semibold text-brand-dark">{value.title}</h3>
                  <p className="mt-3 font-sans text-[15px] leading-7 text-brand-muted">{value.description}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-shell" style={{ background: BRAND.white }}>
        <div className="section-inner">
          <ScrollReveal>
            <div className="mx-auto max-w-3xl text-center">
              <p className="eyebrow justify-center">Timeline</p>
              <h2 className="section-title mt-5">
                {copy.timelineHeadingPrefix}{" "}
                <em className="font-serif italic font-normal text-brand-accent">{copy.timelineHeadingEmphasis}</em>{" "}
                {copy.timelineHeadingSuffix}
              </h2>
            </div>
          </ScrollReveal>

          <div className="mt-12 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-4">
              {MILESTONES.map((milestone, index) => (
                <ScrollReveal key={milestone.year} delay={index * 0.08}>
                  <div className="surface-card flex items-start gap-5">
                    <div className="pill-tag min-w-[84px] justify-center">{milestone.year}</div>
                    <p className="font-sans text-[15px] leading-7 text-brand-dark">{milestone.label}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>

            <ScrollReveal delay={0.2} dir="right" stiff={65} damp={10}>
              <div className="surface-card h-full">
                <div
                  style={{
                    borderRadius: 20,
                    overflow: "hidden",
                    border: `2px solid ${BRAND.accentBorder}`,
                  }}
                >
                  <Image
                    src={DIRECTOR.photo}
                    alt={`${DIRECTOR.name} — Founder and Director of Brindavan Accounts`}
                    width={520}
                    height={420}
                    style={{ width: "100%", height: "auto", display: "block" }}
                  />
                </div>
                <p className="eyebrow mt-6">Leadership</p>
                <h3 className="mt-4 font-sans text-2xl font-semibold text-brand-dark">{copy.directorCardHeading}</h3>
                <p className="mt-4 font-sans text-[15px] leading-7 text-brand-muted">{copy.directorCardBody}</p>
                <Link href={copy.directorCta.href} className="cta-secondary mt-6">
                  {copy.directorCta.label}
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>
    </main>
  );
}
