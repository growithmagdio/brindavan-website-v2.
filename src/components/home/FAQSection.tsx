"use client";

import { useState } from "react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { BRAND } from "@/lib/constants";
import { HOME_FAQS } from "@/data/homepage";

export function FAQSection() {
  const [oi, setOi] = useState<number | null>(null);

  return (
    <section className="relative bg-white px-6 py-[100px] md:py-[160px]">
      <div className="mx-auto grid max-w-page gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <ScrollReveal>
          <h2 className="display-md font-sans text-ink lg:sticky lg:top-32">
            <em className="font-serif not-italic text-signal">Frequently</em> Asked Questions.
          </h2>
        </ScrollReveal>
        <div className="border-t border-sand">
          {HOME_FAQS.map((f, i) => (
            <ScrollReveal key={i} delay={i * 0.06} stiff={80} damp={12}>
              <div className="border-b border-sand">
                <button
                  onClick={() => setOi(oi === i ? null : i)}
                  aria-expanded={oi === i}
                  className="group flex w-full cursor-pointer items-center justify-between gap-6 bg-transparent py-7 text-left"
                  style={{ border: "none" }}
                >
                  <span className="font-sans text-[clamp(18px,1.7vw,23px)] font-medium leading-[1.25] tracking-[0.01em] text-ink transition-colors group-hover:text-signal-ink">
                    {f.q}
                  </span>
                  <span
                    aria-hidden
                    className="flex h-10 w-10 min-w-10 items-center justify-center rounded-full"
                    style={{
                      background: oi === i ? BRAND.signal : BRAND.linen,
                      transition: "transform 0.5s cubic-bezier(0.22,1,0.36,1), background 0.3s",
                      transform: oi === i ? "rotate(45deg)" : "rotate(0)",
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                      <path d="M8 3v10M3 8h10" stroke={oi === i ? "white" : BRAND.accent} strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </span>
                </button>
                <div
                  style={{
                    display: "grid",
                    gridTemplateRows: oi === i ? "1fr" : "0fr",
                    transition: "grid-template-rows 0.55s cubic-bezier(0.22,1,0.36,1)",
                  }}
                >
                  <div style={{ overflow: "hidden" }}>
                    <p className="pb-8 pr-14 font-sans text-[16px] leading-[1.55] tracking-[0.01em] text-ink-soft">{f.a}</p>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
