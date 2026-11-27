"use client";

import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { DotGrid } from "@/components/ui/DotGrid";
import { useParallax } from "@/hooks/useParallax";
import { BRAND } from "@/lib/constants";
import { HOME_WORKFLOW } from "@/data/homepage";

export function WorkflowSection() {
  const { ref: pRef, offset } = useParallax(0.06);

  return (
    <section ref={pRef} style={{ position: "relative", padding: "100px 24px", background: BRAND.white, overflow: "hidden" }}>
      <DotGrid opacity={0.45} color="#D5D5D5" size={28} />
      <div style={{ maxWidth: 1100, margin: "0 auto", position: "relative", zIndex: 1, transform: `translateY(${offset * 0.3}px)` }}>
        <ScrollReveal>
          <div style={{ textAlign: "center", marginBottom: 12 }}>
            <span className="font-sans text-[13px] font-semibold uppercase tracking-widest" style={{ color: BRAND.muted }}>
              {HOME_WORKFLOW.eyebrow}
            </span>
          </div>
          <h2
            className="font-sans font-bold"
            style={{
              fontSize: "clamp(28px,4vw,46px)",
              color: BRAND.dark,
              textAlign: "center",
              lineHeight: 1.12,
              marginBottom: 64,
            }}
          >
            {HOME_WORKFLOW.titlePrefix}{" "}
            <em className="font-serif italic font-normal" style={{ color: BRAND.accent }}>
              {HOME_WORKFLOW.titleEmphasis}
            </em>{" "}
            {HOME_WORKFLOW.titleSuffix}
          </h2>
        </ScrollReveal>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 0 }}>
          {HOME_WORKFLOW.steps.map((step, i) => (
            <ScrollReveal key={i} delay={i * 0.14} stiff={60} damp={8}>
              <div style={{ padding: "0 24px", textAlign: "left", borderLeft: i > 0 ? "1px solid #E5E5E5" : "none", minHeight: 200 }}>
                <div className="font-sans font-bold" style={{ fontSize: 48, color: BRAND.accent, opacity: 0.2, lineHeight: 1, marginBottom: 16 }}>
                  {step.num}
                </div>
                <h3 className="font-sans text-[22px] font-bold" style={{ color: BRAND.dark, marginBottom: 10 }}>
                  {step.title}
                </h3>
                <p className="font-sans text-[15px]" style={{ color: BRAND.muted, lineHeight: 1.65 }}>
                  {step.desc}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
