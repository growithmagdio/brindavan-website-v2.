import { publicPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DotGrid } from "@/components/ui/DotGrid";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { SERVICE_DETAILS, getServiceBySlug } from "@/data/services";
import { BRAND } from "@/lib/constants";

interface ServiceDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export function generateStaticParams() {
  return SERVICE_DETAILS.map((service) => ({
    slug: service.slug,
  }));
}

export async function generateMetadata(props: ServiceDetailPageProps): Promise<Metadata> {
  const params = await props.params;
  const service = getServiceBySlug(params.slug);

  if (!service) {
    return {
      title: "Service Not Found",
    };
  }

  return publicPageMetadata({
    title: service.title,
    description: service.shortDescription,
    path: `/services/${service.slug}`,
  });
}

export default async function ServiceDetailPage(props: ServiceDetailPageProps) {
  const params = await props.params;
  const service = getServiceBySlug(params.slug);

  if (!service) {
    notFound();
  }

  return (
    <main>
      <section
        style={{
          background: BRAND.white,
          padding: "200px 24px 88px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <DotGrid opacity={0.34} color="#E5DCF1" size={30} />
        <div aria-hidden className="hero-orb right-[-10%] top-[6%] h-[420px] w-[420px] md:h-[620px] md:w-[620px]" />
        <div style={{ maxWidth: 1200, margin: "0 auto", position: "relative", zIndex: 1 }}>
          <p className="eyebrow enter">Services</p>
          <h1 className="display-lg mt-6 max-w-[1100px] text-ink">
            <span className="line-mask">
              <span style={{ ["--enter-delay" as string]: "80ms" }}>{service.title}</span>
            </span>
          </h1>
          <p className="enter section-copy mt-8 max-w-3xl !text-[clamp(18px,1.7vw,23px)] !font-medium !leading-[1.3]" style={{ ["--enter-delay" as string]: "240ms" }}>{service.heroSummary}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/contact" className="cta-primary">
              Talk to Brindavan
            </Link>
            <Link
              href="/services"
              className="font-sans text-sm font-semibold"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "14px 24px",
                borderRadius: 999,
                border: `1px solid ${BRAND.accent}`,
                color: BRAND.accent,
                textDecoration: "none",
              }}
            >
              View all services
            </Link>
          </div>
        </div>
      </section>

      <section className="section-shell" style={{ background: BRAND.white }}>
        <DotGrid opacity={0.28} color="#D5D5D5" size={28} />
        <div className="section-inner grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)] lg:items-start">
          <ScrollReveal>
            <div>
              <p className="eyebrow">Overview</p>
              <h2 className="section-title mt-4">Clear support for a business function that cannot be left to chance.</h2>
              <p className="mt-6 max-w-2xl font-sans text-base leading-8 text-brand-muted">{service.shortDescription}</p>
              <p className="mt-6 max-w-2xl font-sans text-base leading-8 text-brand-muted">
                Brindavan approaches this work with the same operating principle reflected in the original mockup: keep the workflow organized, visible, and dependable so founders are not chasing paperwork across disconnected systems.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.08} stiff={72} damp={11}>
            <div
              style={{
                background: "rgba(120, 88, 192,0.05)",
                borderRadius: 16,
                padding: 32,
              }}
            >
              <p className="font-sans text-xs font-semibold uppercase tracking-[0.16em]" style={{ color: BRAND.muted }}>
                Typical Support Includes
              </p>
              <div className="mt-6 grid gap-4">
                {service.supportPoints.map((point, index) => (
                  <div
                    key={point}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "40px minmax(0,1fr)",
                      gap: 14,
                      alignItems: "start",
                      paddingBottom: index === service.supportPoints.length - 1 ? 0 : 16,
                      borderBottom: index === service.supportPoints.length - 1 ? "none" : "1px solid rgba(107,63,160,0.12)",
                    }}
                  >
                    <div
                      className="font-sans text-sm font-semibold"
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 999,
                        background: BRAND.white,
                        color: BRAND.accent,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: `1px solid ${BRAND.accentBorder}`,
                      }}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </div>
                    <p className="font-sans text-[15px] leading-7 text-brand-dark">{point}</p>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section style={{ padding: "0 24px 96px", background: BRAND.white }}>
        <ScrollReveal delay={0.12}>
          <div
            style={{
              maxWidth: 1080,
              margin: "0 auto",
              borderRadius: 24,
              padding: "56px clamp(24px,5vw,64px)",
              background: BRAND.signal,
              color: BRAND.white,
            }}
          >
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.16em]" style={{ color: "rgba(255,255,255,0.72)" }}>
              Next Step
            </p>
            <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div style={{ maxWidth: 640 }}>
                <h2 className="display-md font-sans">
                  Start with the service conversation, then shape the workflow around your business.
                </h2>
                <p className="mt-5 font-sans text-[17px] leading-[1.5]" style={{ color: "rgba(255,255,255,0.88)" }}>
                  If this is the area you need help with, Brindavan can scope the work, set expectations, and map out the next compliance steps with you.
                </p>
              </div>
              <Link
                href="/contact"
                className="font-sans text-sm font-semibold"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "14px 24px",
                  borderRadius: 12,
                  background: BRAND.white,
                  color: BRAND.ink,
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                }}
              >
                Contact Brindavan
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </main>
  );
}
