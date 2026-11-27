"use client";

import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { DotGrid } from "@/components/ui/DotGrid";
import { BRAND } from "@/lib/constants";
import { HOME_PROBLEMS } from "@/data/homepage";

const icons = [
  <svg key="clipboard" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5">
    <rect x="6" y="4" width="12" height="16" rx="2" />
    <path d="M9 4.5h6M9 9h6M9 13h6" />
  </svg>,
  <svg key="clock" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>,
  <svg key="stack" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5">
    <path d="M12 3L3 8l9 5 9-5-9-5Z" />
    <path d="M3 12l9 5 9-5" />
    <path d="M3 16l9 5 9-5" />
  </svg>,
];

export function ProblemSection() {
  return (
    <section style={{ position: "relative", padding: "100px 24px", background: BRAND.lightBg, overflow: "hidden" }}>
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
              marginBottom: 12,
            }}
          >
            Running a business in Singapore
          </h2>
          <h2
            className="font-sans font-bold"
            style={{
              fontSize: "clamp(28px,4vw,46px)",
              textAlign: "center",
              lineHeight: 1.15,
              marginBottom: 60,
              color: BRAND.dark,
            }}
          >
            <em className="font-serif italic font-normal" style={{ color: BRAND.accent }}>
              shouldn&apos;t mean drowning
            </em>{" "}
            in paperwork
          </h2>
        </ScrollReveal>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 20 }}>
          {HOME_PROBLEMS.map((item, i) => (
            <ScrollReveal key={i} delay={i * 0.13} stiff={70} damp={9}>
              <div
                style={{
                  background: BRAND.white,
                  border: "1px solid #E8E8E8",
                  borderRadius: 16,
                  padding: 36,
                  transition: "all 0.35s cubic-bezier(0.34,1.56,0.64,1)",
                  cursor: "default",
                  height: "100%",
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
                <div style={{ width: 52, height: 52, borderRadius: 12, background: BRAND.accentBg, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
                  {icons[i]}
                </div>
                <h3 className="font-sans text-xl font-semibold" style={{ color: BRAND.dark, marginBottom: 10 }}>
                  {item.title}
                </h3>
                <p className="font-sans text-[15px]" style={{ color: BRAND.muted, lineHeight: 1.65 }}>
                  {item.description}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
