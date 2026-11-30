"use client";

import { useCallback, useRef } from "react";
import Link from "next/link";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { useViewportProgress } from "@/hooks/useViewportProgress";
import { HOME_DOCUMENT_FLOW } from "@/data/homepage";

const SHEETS = [
  { z: 0, x: -40, y: 30, accent: "#E7DCDB" },
  { z: 70, x: 0, y: 0, accent: "#F84D35" },
  { z: 140, x: 40, y: -30, accent: "#F73B20" },
];

/** Floating, isometric stack of white document sheets that turns with scroll and pointer. */
function DocumentStack() {
  const pointer = useRef({ x: 0, y: 0 });
  const scroll = useRef(0.5);
  const stackRef = useRef<HTMLDivElement>(null);

  const apply = () => {
    const el = stackRef.current;
    if (!el) return;
    const p = scroll.current;
    el.style.transform = `translate(-50%,-50%) rotateX(${62 - p * 18 + pointer.current.y * -8}deg) rotateZ(${-46 + p * 28 + pointer.current.x * 8}deg)`;
    el.style.setProperty("--spread", String(0.55 + p * 1.0));
  };

  const ref = useViewportProgress<HTMLDivElement>(
    useCallback((p: number) => {
      scroll.current = p;
      apply();
    }, []),
  );

  return (
    <div
      ref={ref}
      aria-hidden
      className="relative mx-auto h-[340px] w-full max-w-[480px] md:h-[460px]"
      style={{ perspective: 1400 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        pointer.current = { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 };
        apply();
      }}
      onPointerLeave={() => {
        pointer.current = { x: 0, y: 0 };
        apply();
      }}
    >
      <div
        ref={stackRef}
        className="absolute left-1/2 top-1/2"
        style={{ transformStyle: "preserve-3d", transform: "translate(-50%,-50%) rotateX(56deg) rotateZ(-34deg)", transition: "transform 0.6s cubic-bezier(0.22,1,0.36,1)" }}
      >
        {SHEETS.map((sheet, i) => (
          <div
            key={i}
            className="absolute bg-white"
            style={{
              width: 240,
              height: 310,
              left: -120 + sheet.x,
              top: -155 + sheet.y,
              borderRadius: 16,
              boxShadow: "rgba(247,59,32,0.1) 0px 8px 24px 0px, rgba(247,59,32,0.05) 0px 2px 8px 0px",
              transform: `translateZ(calc(${sheet.z}px * var(--spread, 1)))`,
              animation: `float-y 6s ease-in-out ${i * -1.6}s infinite`,
              padding: 26,
            }}
          >
            <div style={{ width: 44, height: 44, borderRadius: 12, background: sheet.accent, marginBottom: 24 }} />
            {[88, 64, 78, 52, 70].map((w, j) => (
              <div key={j} style={{ height: 8, width: `${w}%`, borderRadius: 9999, background: j === 0 ? "#360802" : "#E7DCDB", opacity: j === 0 ? 0.85 : 1, marginBottom: 14 }} />
            ))}
            <div style={{ position: "absolute", right: 22, bottom: 22, width: 28, height: 28, borderRadius: 9999, background: sheet.accent }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function PortalCTA() {
  return (
    <section className="bg-white px-3 py-[80px] md:px-4 md:py-[120px]">
      <div className="relative mx-auto max-w-[1232px] overflow-hidden rounded-[24px] bg-linen px-6 py-16 md:px-16 md:py-24">
        <div aria-hidden className="hero-orb -left-40 -top-40 h-[480px] w-[480px] opacity-60" />
        <div className="relative z-[1] grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <ScrollReveal>
            <p className="eyebrow">{HOME_DOCUMENT_FLOW.eyebrow}</p>
            <h2 className="mt-6 font-sans font-medium text-ink" style={{ fontSize: "clamp(2.5rem, 6vw, 5.5rem)", lineHeight: 0.95 }}>
              {HOME_DOCUMENT_FLOW.titlePrefix}{" "}
              <em className="font-serif not-italic text-signal">{HOME_DOCUMENT_FLOW.titleEmphasis}</em>
            </h2>
            <p className="mt-7 max-w-[520px] font-sans text-[17px] leading-[1.5] tracking-[0.01em] text-ink-soft">
              {HOME_DOCUMENT_FLOW.description}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href={HOME_DOCUMENT_FLOW.primaryCta.href} className="cta-primary">
                {HOME_DOCUMENT_FLOW.primaryCta.label}
              </Link>
              <Link href={HOME_DOCUMENT_FLOW.secondaryCta.href} className="link-arrow px-2 py-2">
                {HOME_DOCUMENT_FLOW.secondaryCta.label}
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
                  <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
          </ScrollReveal>
          <ScrollReveal dir="scale" delay={0.15} stiff={60} damp={12}>
            <DocumentStack />
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
