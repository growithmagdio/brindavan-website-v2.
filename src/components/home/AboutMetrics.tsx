"use client";

import { useCallback } from "react";
import Image from "next/image";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { DepthStage } from "@/components/ui/DepthStage";
import { AnimatedNumber } from "@/components/charts/AnimatedNumber";
import { useViewportProgress } from "@/hooks/useViewportProgress";
import { DIRECTOR } from "@/data/about";
import { HOME_ABOUT, HOME_STATS } from "@/data/homepage";

export function AboutMetrics() {
  // Portrait drifts and settles inside its frame as the section scrolls.
  const photoRef = useViewportProgress<HTMLDivElement>(
    useCallback((p: number, el: HTMLDivElement) => {
      el.style.transform = `scale(${1.18 - Math.min(1, p * 1.5) * 0.18}) translate3d(0, ${(0.5 - p) * 40}px, 0)`;
    }, []),
  );

  return (
    <section className="relative bg-white px-6 py-[100px] md:py-[160px]">
      <div className="mx-auto max-w-page">
        <div className="grid items-end gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:gap-20">
          <ScrollReveal>
            <p className="eyebrow">{HOME_ABOUT.eyebrow}</p>
            <h2 className="display-lg mt-6 text-ink">
              {HOME_ABOUT.titlePrefix}{" "}
              <em className="whitespace-nowrap font-serif not-italic text-signal">{HOME_ABOUT.titleEmphasis}</em>{" "}
              {HOME_ABOUT.titleSuffix}
            </h2>
          </ScrollReveal>

          <ScrollReveal dir="flip" delay={0.1} stiff={55} damp={11}>
            <figure className="card-lift overflow-hidden p-2">
              <div className="overflow-hidden rounded-[12px]">
                <div ref={photoRef} style={{ willChange: "transform" }}>
                  <Image
                    src={DIRECTOR.photo}
                    alt={`${DIRECTOR.name} — Director of Brindavan Accounts`}
                    width={420}
                    height={520}
                    sizes="(min-width: 1024px) 420px, calc(100vw - 48px)"
                    className="warm-grade block h-auto w-full object-cover"
                    style={{ aspectRatio: "420 / 440", objectPosition: "center 20%" }}
                  />
                </div>
              </div>
              <figcaption className="px-4 pb-4 pt-5">
                <p className="font-sans text-[23px] font-medium leading-tight text-ink">{HOME_ABOUT.directorName}</p>
                <p className="mt-1.5 font-sans text-[14px] leading-[1.45] tracking-[0.02em] text-ink-soft">
                  {HOME_ABOUT.directorTitle} · {HOME_ABOUT.directorSummary}
                </p>
                <p className="mt-3 inline-flex rounded-full bg-linen px-3 py-1.5 font-sans text-[12px] font-medium tracking-[0.03em] text-signal-ink">
                  {HOME_ABOUT.directorAward}
                </p>
              </figcaption>
            </figure>
          </ScrollReveal>
        </div>

        <DepthStage className="mt-20 grid grid-cols-2 border-t border-sand md:mt-28 lg:grid-cols-4" tilt={18}>
          {HOME_STATS.map((stat, i) => (
            <div
              key={stat.label}
              className={`border-sand py-8 pr-4 md:py-10 ${i % 2 === 1 ? "border-l pl-5 md:pl-8" : ""} ${i >= 2 ? "border-t lg:border-t-0" : ""} ${i === 2 ? "lg:border-l lg:pl-8" : ""}`}
            >
              <div
                className={`tnum font-sans font-medium leading-[0.9] ${stat.filled ? "text-signal" : "text-ink"}`}
                style={{ fontSize: "clamp(3.25rem, 7.4vw, 6.625rem)" }}
              >
                <AnimatedNumber value={stat.end} duration={1800} />
                {stat.suffix}
              </div>
              <p className="mt-4 whitespace-pre-line font-sans text-[14px] font-medium leading-[1.4] tracking-[0.03em] text-ink-soft">
                {stat.label}
              </p>
            </div>
          ))}
        </DepthStage>
      </div>
    </section>
  );
}
