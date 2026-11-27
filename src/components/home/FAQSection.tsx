"use client";

import { useState } from "react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { DotGrid } from "@/components/ui/DotGrid";
import { BRAND } from "@/lib/constants";
import { HOME_FAQS } from "@/data/homepage";

export function FAQSection() {
  const [oi, setOi] = useState<number | null>(null);

  return (
    <section style={{ position: "relative", padding: "100px 24px", background: BRAND.white, overflow: "hidden" }}>
      <DotGrid opacity={0.4} color="#D5D5D5" size={28} />
      <div style={{ maxWidth: 740, margin: "0 auto", position: "relative", zIndex: 1 }}>
        <ScrollReveal>
          <h2
            className="font-sans font-bold"
            style={{
              fontSize: "clamp(30px,4.5vw,50px)",
              color: BRAND.dark,
              textAlign: "center",
              lineHeight: 1.1,
              marginBottom: 56,
            }}
          >
            <em className="font-serif italic font-normal" style={{ color: BRAND.accent }}>
              Frequently
            </em>{" "}
            Asked Questions.
          </h2>
        </ScrollReveal>
        <div>
          {HOME_FAQS.map((f, i) => (
            <ScrollReveal key={i} delay={i * 0.07} stiff={80} damp={11}>
              <div style={{ borderBottom: "1px solid #E8E8E8" }}>
                <button
                  onClick={() => setOi(oi === i ? null : i)}
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "22px 0",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <span className="font-sans text-[17px] font-medium" style={{ color: BRAND.dark, paddingRight: 24 }}>
                    {f.q}
                  </span>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      minWidth: 36,
                      borderRadius: 10,
                      background: BRAND.accent,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "transform 0.4s cubic-bezier(0.34,1.56,0.64,1)",
                      transform: oi === i ? "rotate(45deg)" : "rotate(0)",
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M8 3v10M3 8h10" stroke="white" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </div>
                </button>
                <div
                  style={{
                    maxHeight: oi === i ? 300 : 0,
                    overflow: "hidden",
                    transition: "max-height 0.5s cubic-bezier(0.34,1.56,0.64,1)",
                  }}
                >
                  <p className="font-sans text-[15px]" style={{ color: BRAND.muted, lineHeight: 1.7, paddingBottom: 22, paddingRight: 60 }}>
                    {f.a}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
