"use client";

import Link from "next/link";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { DotGrid } from "@/components/ui/DotGrid";
import { BRAND } from "@/lib/constants";
import type { ReactNode } from "react";
import { HOME_SERVICES } from "@/data/homepage";
import type { ServiceDetail } from "@/data/services";

interface Service {
  service: ServiceDetail;
  icon: ReactNode;
}

const serviceCards: Service[] = [
  {
    service: HOME_SERVICES.featuredServices[0],
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    service: HOME_SERVICES.featuredServices[1],
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5">
        <path d="M3 21h18M5 21V7l8-4v18M13 21V7l6 3v11" />
      </svg>
    ),
  },
  {
    service: HOME_SERVICES.featuredServices[2],
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5">
        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        <path d="M9 14l2 2 4-4" />
      </svg>
    ),
  },
  {
    service: HOME_SERVICES.featuredServices[3],
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </svg>
    ),
  },
  {
    service: HOME_SERVICES.featuredServices[4],
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
        <polyline points="14 2 14 8 20 8" />
      </svg>
    ),
  },
  {
    service: HOME_SERVICES.featuredServices[5],
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
  },
];

export function ServicesGrid() {
  return (
    <section style={{ padding: "100px 24px", background: BRAND.lightBg, position: "relative" }}>
      <DotGrid opacity={0.5} color="#D0D0D0" size={28} />
      <div style={{ maxWidth: 1100, margin: "0 auto", position: "relative", zIndex: 1 }}>
        <ScrollReveal>
          <div style={{ textAlign: "center", marginBottom: 60 }}>
            <h2
              className="font-sans font-bold"
              style={{ fontSize: "clamp(28px,4vw,46px)", color: BRAND.dark, lineHeight: 1.12 }}
            >
              {HOME_SERVICES.titlePrefix}{" "}
              <em className="font-serif italic font-normal" style={{ color: BRAND.accent }}>
                {HOME_SERVICES.titleEmphasis}
              </em>
            </h2>
            <p className="font-sans" style={{ fontSize: 17, color: BRAND.muted, maxWidth: 560, margin: "16px auto 0", lineHeight: 1.6 }}>
              {HOME_SERVICES.description}
            </p>
          </div>
        </ScrollReveal>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(310px,1fr))", gap: 20 }}>
          {serviceCards.map((s, i) => (
            <ScrollReveal key={i} delay={i * 0.09} stiff={70} damp={10}>
              <Link
                href={`/services/${s.service.slug}`}
                style={{
                  background: BRAND.white,
                  borderRadius: 16,
                  padding: 36,
                  border: "1px solid #E8E8E8",
                  transition: "all 0.35s cubic-bezier(0.34,1.56,0.64,1)",
                  cursor: "pointer",
                  height: "100%",
                  display: "block",
                  textDecoration: "none",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = BRAND.accent;
                  e.currentTarget.style.transform = "translateY(-6px) scale(1.01)";
                  e.currentTarget.style.boxShadow = "0 16px 48px rgba(0,0,0,0.07)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "#E8E8E8";
                  e.currentTarget.style.transform = "translateY(0) scale(1)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 12,
                    background: BRAND.accentBg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 20,
                  }}
                >
                  {s.icon}
                </div>
                <h3 className="font-sans text-[19px] font-semibold" style={{ color: BRAND.dark, marginBottom: 8 }}>
                  {s.service.title}
                </h3>
                <p className="font-sans text-[15px]" style={{ color: BRAND.muted, lineHeight: 1.65 }}>
                  {s.service.shortDescription}
                </p>
                <span
                  className="font-sans text-[14px] font-semibold"
                  style={{ color: BRAND.accent, display: "inline-flex", alignItems: "center", gap: 8, marginTop: 18 }}
                >
                  Explore service
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <path d="M3 8h10M9 4l4 4-4 4" stroke={BRAND.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </Link>
            </ScrollReveal>
          ))}
        </div>
        <ScrollReveal delay={0.4}>
          <div style={{ textAlign: "center", marginTop: 48 }}>
            <Link
              href={HOME_SERVICES.cta.href}
              className="font-sans text-[15px] font-semibold inline-flex items-center gap-1.5 transition-all duration-200 hover:gap-2.5"
              style={{ color: BRAND.accent, textDecoration: "none" }}
            >
              {HOME_SERVICES.cta.label}
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M3 8h10M9 4l4 4-4 4" stroke={BRAND.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
