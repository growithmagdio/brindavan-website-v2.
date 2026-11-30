"use client";

import Link from "next/link";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { TiltCard } from "@/components/ui/TiltCard";
import { BRAND } from "@/lib/constants";
import { HOME_TESTIMONIALS } from "@/data/homepage";

function StarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill={BRAND.signal}>
      <path d="M8 0L9.8 5.2L15.2 5.6L11.2 9.2L12.4 14.4L8 11.6L3.6 14.4L4.8 9.2L0.8 5.6L6.2 5.2Z" />
    </svg>
  );
}

export function Testimonials() {
  return (
    <section className="relative bg-white px-6 py-[100px] md:py-[160px]">
      <div className="mx-auto max-w-page">
        <ScrollReveal>
          <h2 className="display-md max-w-[900px] font-sans text-ink">
            {HOME_TESTIMONIALS.titlePrefix}{" "}
            <em className="font-serif not-italic text-signal">{HOME_TESTIMONIALS.titleEmphasis}</em>{" "}
            {HOME_TESTIMONIALS.titleSuffix}
          </h2>
        </ScrollReveal>
        <div className="mt-16 grid gap-4 md:grid-cols-3">
          {HOME_TESTIMONIALS.items.map((t, i) => (
            <ScrollReveal key={i} dir="flip" delay={i * 0.12} stiff={58} damp={11} style={{ height: "100%" }}>
              <TiltCard className={`h-full overflow-hidden ${i === 1 ? "card-tint" : "card-lift"}`} max={5}>
                <figure className="flex h-full flex-col p-7 md:p-9">
                  <div className="mb-8 flex gap-1" aria-hidden>
                    {[...Array(5)].map((_, j) => (
                      <StarIcon key={j} />
                    ))}
                  </div>
                  <blockquote className="flex-1 font-sans text-[clamp(18px,1.6vw,21px)] font-medium leading-[1.4] tracking-[0.01em] text-ink">
                    &ldquo;{t.text}&rdquo;
                  </blockquote>
                  <figcaption className="mt-10 flex items-center gap-3 border-t border-sand pt-5">
                    <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-linen font-sans text-[15px] font-medium text-signal-ink">
                      {t.name.replace(/^(Mr|Ms|Mrs|Dr)\.?\s*/i, "").charAt(0)}
                    </span>
                    <span>
                      <span className="block font-sans text-[15px] font-medium text-ink">{t.name}</span>
                      {t.company && <span className="mt-0.5 block font-sans text-[13px] tracking-[0.02em] text-ink-soft">{t.company}</span>}
                    </span>
                  </figcaption>
                </figure>
              </TiltCard>
            </ScrollReveal>
          ))}
        </div>
        <ScrollReveal delay={0.3}>
          <div className="mt-12">
            <Link href={HOME_TESTIMONIALS.cta.href} className="link-arrow">
              {HOME_TESTIMONIALS.cta.label}
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
                <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
