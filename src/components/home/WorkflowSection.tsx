"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { HOME_WORKFLOW } from "@/data/homepage";

const ParticleConstruct = dynamic(
  () => import("@/components/three/ParticleConstruct").then((m) => m.ParticleConstruct),
  { ssr: false },
);

const STEPS = HOME_WORKFLOW.steps;

/**
 * Pinned scroll story: as the visitor scrolls, the particle construct morphs
 * through one shape per step (idea → organised grid → ledger → rising report)
 * while the 01–04 indicator tracks progress.
 */
export function WorkflowSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const morphRef = useRef(0);
  const barRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let raf = 0;
    let last = -1;
    const update = () => {
      raf = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const span = Math.max(1, rect.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / span));
      // Dwell on each shape: hold for the first ~45% of each segment, then morph.
      const n = STEPS.length - 1;
      const f = p * n;
      const i = Math.min(n - 1, Math.floor(f));
      const frac = Math.min(1, Math.max(0, (f - i - 0.35) / 0.55));
      morphRef.current = (i + frac * frac * (3 - 2 * frac)) / n;
      const idx = Math.min(STEPS.length - 1, Math.round(morphRef.current * n));
      if (idx !== last) {
        last = idx;
        setActive(idx);
      }
      if (barRef.current) barRef.current.style.transform = `scaleY(${p})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const step = STEPS[active];

  return (
    <section ref={sectionRef} className="relative h-[420svh] bg-linen" aria-label={HOME_WORKFLOW.eyebrow}>
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden px-6 pb-8 pt-[100px] md:pt-[120px]">
        <div className="relative mx-auto grid w-full max-w-page flex-1 gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10">
          <div className="relative z-[2] flex flex-col">
            <p className="eyebrow">{HOME_WORKFLOW.eyebrow}</p>
            <h2 className="mt-5 font-sans font-medium text-ink" style={{ fontSize: "clamp(2.4rem, 5vw, 4.5rem)", lineHeight: 1 }}>
              {HOME_WORKFLOW.titlePrefix}{" "}
              <em className="font-serif not-italic text-signal">{HOME_WORKFLOW.titleEmphasis}</em>{" "}
              {HOME_WORKFLOW.titleSuffix}
            </h2>

            {/* Scroll indicator 01 – 04 */}
            <div className="mt-8 flex gap-5 md:mt-12">
              <div className="relative w-px shrink-0 bg-sand">
                <div ref={barRef} className="absolute inset-0 origin-top bg-signal" style={{ transform: "scaleY(0)" }} />
              </div>
              <ol className="flex-1 space-y-1">
                {STEPS.map((s, i) => (
                  <li key={s.num}>
                    <div
                      className="flex items-baseline gap-4 py-1.5 transition-colors duration-500 md:py-2"
                      style={{ color: i === active ? "#360802" : "#ABABAB" }}
                    >
                      <span className="tnum font-sans text-[14px] font-medium tracking-[0.03em]" style={{ color: i === active ? "#D42C13" : undefined }}>
                        {s.num}
                      </span>
                      <span className="font-sans font-medium leading-none" style={{ fontSize: "clamp(1.5rem, 2.6vw, 2.06rem)" }}>
                        {s.title}
                      </span>
                    </div>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateRows: i === active ? "1fr" : "0fr",
                        opacity: i === active ? 1 : 0,
                        transition: "grid-template-rows 0.6s cubic-bezier(0.22,1,0.36,1), opacity 0.4s ease",
                      }}
                    >
                      <p className="overflow-hidden pl-[34px] font-sans text-[clamp(15px,1.4vw,18px)] font-medium leading-[1.45] tracking-[0.01em] text-ink-soft">
                        <span className="block max-w-[420px] pb-3 pt-1">{s.desc}</span>
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

          </div>

          <div className="relative min-h-[34svh] lg:min-h-0">
            <ParticleConstruct
              shapes={["brain", "grid", "ledger", "bars"]}
              morphRef={morphRef}
              scale={0.92}
              motion="sway"
              className="absolute inset-0"
            />
            <div
              aria-hidden
              className="tnum pointer-events-none absolute bottom-0 right-0 font-sans font-medium leading-[0.8] text-white"
              style={{ fontSize: "clamp(6rem, 16vw, 15rem)", WebkitTextStroke: "1.5px rgba(247,59,32,0.35)", color: "transparent" }}
            >
              {step.num}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
