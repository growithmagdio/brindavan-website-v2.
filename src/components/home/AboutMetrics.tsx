"use client";

import Image from "next/image";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { DotGrid } from "@/components/ui/DotGrid";
import { AnimatedNumber } from "@/components/charts/AnimatedNumber";
import { BRAND } from "@/lib/constants";
import { DIRECTOR } from "@/data/about";
import { HOME_ABOUT, HOME_STATS, type HomeStat } from "@/data/homepage";

function StatCard({ stat }: { stat: HomeStat }) {
  return (
    <div
      className={`flex h-full min-h-[168px] flex-col justify-between gap-6 rounded-2xl p-7 transition-[transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-1.5 hover:shadow-[0_18px_48px_rgba(21,16,32,0.12)] ${
        stat.filled ? "bg-brand-accent text-white" : "border border-[#E8E2F2] bg-white"
      }`}
    >
      <div className="font-sans text-[48px] font-bold leading-none tracking-[-0.03em]" style={{ color: stat.filled ? BRAND.white : BRAND.accent }}>
        <AnimatedNumber value={stat.end} duration={1800} />
        {stat.suffix}
      </div>
      <div
        className="whitespace-pre-line font-sans text-[15px] font-medium leading-snug"
        style={{ color: stat.filled ? "rgba(255,255,255,0.85)" : BRAND.muted }}
      >
        {stat.label}
      </div>
    </div>
  );
}

export function AboutMetrics() {
  return (
    <section style={{ position: "relative", padding: "100px 24px 80px", background: BRAND.white, overflow: "hidden" }}>
      <DotGrid opacity={0.45} color="#D5D5D5" size={28} />
      <div style={{ maxWidth: 1100, margin: "0 auto", position: "relative", zIndex: 1 }}>
        <ScrollReveal>
          <div style={{ textAlign: "center", marginBottom: 12 }}>
            <span className="font-sans text-[13px] font-semibold uppercase tracking-widest" style={{ color: BRAND.muted }}>
              {HOME_ABOUT.eyebrow}
            </span>
          </div>
          <h2
            className="font-sans font-bold"
            style={{
              fontSize: "clamp(28px,4.5vw,48px)",
              color: BRAND.dark,
              textAlign: "center",
              lineHeight: 1.12,
              marginBottom: 60,
            }}
          >
            {HOME_ABOUT.titlePrefix}{" "}
            <em className="font-serif italic font-normal" style={{ color: BRAND.accent }}>
              {HOME_ABOUT.titleEmphasis}
            </em>{" "}
            {HOME_ABOUT.titleSuffix}
          </h2>
        </ScrollReveal>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 48, alignItems: "center" }}>
          <ScrollReveal delay={0.1} dir="left" stiff={65} damp={10}>
            <div
              style={{
                borderRadius: 20,
                overflow: "hidden",
                border: `3px solid ${BRAND.accentBorder}`,
                boxShadow: "0 20px 60px rgba(107,63,160,0.1)",
                maxWidth: 420,
                margin: "0 auto",
              }}
            >
              <Image
                src={DIRECTOR.photo}
                alt={`${DIRECTOR.name} — Director of Brindavan Accounts`}
                width={420}
                height={520}
                sizes="(min-width: 480px) 420px, calc(100vw - 48px)"
                style={{ width: "100%", height: "auto", display: "block", objectFit: "cover" }}
              />
            </div>
            <div style={{ textAlign: "center", marginTop: 16 }}>
              <p className="font-sans text-base font-semibold" style={{ color: BRAND.dark }}>
                {HOME_ABOUT.directorName}
              </p>
              <p className="font-sans text-[13px]" style={{ color: BRAND.muted, marginTop: 2, lineHeight: 1.5 }}>
                {HOME_ABOUT.directorTitle} · {HOME_ABOUT.directorSummary}
              </p>
              <p className="font-sans text-xs font-medium" style={{ color: BRAND.accent, marginTop: 4 }}>
                {HOME_ABOUT.directorAward}
              </p>
            </div>
          </ScrollReveal>
          <ScrollReveal delay={0.25} dir="right" stiff={65} damp={10}>
            <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
              {HOME_STATS.map((s, i) => (
                <StatCard key={i} stat={s} />
              ))}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
