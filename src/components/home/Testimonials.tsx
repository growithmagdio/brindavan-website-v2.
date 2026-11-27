"use client";

import Link from "next/link";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { DotGrid } from "@/components/ui/DotGrid";
import { BRAND } from "@/lib/constants";
import { HOME_TESTIMONIALS } from "@/data/homepage";

function StarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill={BRAND.accent}>
      <path d="M8 0L9.8 5.2L15.2 5.6L11.2 9.2L12.4 14.4L8 11.6L3.6 14.4L4.8 9.2L0.8 5.6L6.2 5.2Z" />
    </svg>
  );
}

export function Testimonials() {
  return (
    <section style={{ padding: "100px 24px", background: BRAND.lightBg, position: "relative" }}>
      <DotGrid opacity={0.5} color="#D0D0D0" size={28} />
      <div style={{ maxWidth: 1100, margin: "0 auto", position: "relative", zIndex: 1 }}>
        <ScrollReveal>
          <h2
            className="font-sans font-bold"
            style={{
              fontSize: "clamp(28px,4vw,46px)",
              color: BRAND.dark,
              textAlign: "center",
              lineHeight: 1.15,
              marginBottom: 60,
            }}
          >
            {HOME_TESTIMONIALS.titlePrefix}{" "}
            <em className="font-serif italic font-normal" style={{ color: BRAND.accent }}>
              {HOME_TESTIMONIALS.titleEmphasis}
            </em>{" "}
            {HOME_TESTIMONIALS.titleSuffix}
          </h2>
        </ScrollReveal>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 20 }}>
          {HOME_TESTIMONIALS.items.map((t, i) => (
            <ScrollReveal key={i} delay={i * 0.12} stiff={70} damp={10}>
              <div
                style={{
                  background: BRAND.white,
                  borderRadius: 16,
                  padding: 36,
                  border: "1px solid #E8E8E8",
                  height: "100%",
                  transition: "all 0.35s cubic-bezier(0.34,1.56,0.64,1)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-5px)";
                  e.currentTarget.style.boxShadow = "0 14px 44px rgba(0,0,0,0.07)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <div style={{ display: "flex", gap: 4, marginBottom: 16 }}>
                  {[...Array(5)].map((_, j) => (
                    <StarIcon key={j} />
                  ))}
                </div>
                <p className="font-sans text-[15px]" style={{ color: BRAND.dark, lineHeight: 1.7, marginBottom: 24 }}>
                  &ldquo;{t.text}&rdquo;
                </p>
                <div>
                  <div className="font-sans text-[15px] font-semibold" style={{ color: BRAND.dark }}>
                    {t.name}
                  </div>
                  {t.company && (
                    <div className="font-sans text-[13px]" style={{ color: BRAND.muted, marginTop: 2 }}>
                      {t.company}
                    </div>
                  )}
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
        <ScrollReveal delay={0.4}>
          <div style={{ textAlign: "center", marginTop: 48 }}>
            <Link
              href={HOME_TESTIMONIALS.cta.href}
              className="font-sans text-[15px] font-semibold inline-flex items-center gap-1.5 transition-all duration-200 hover:gap-2.5"
              style={{ color: BRAND.accent, textDecoration: "none" }}
            >
              {HOME_TESTIMONIALS.cta.label}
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
