"use client";

import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { ScrubWords } from "@/components/ui/ScrubWords";
import { TiltCard } from "@/components/ui/TiltCard";
import { BRAND } from "@/lib/constants";
import { HOME_PROBLEMS } from "@/data/homepage";

const icons = [
  <svg key="clipboard" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="6" y="4" width="12" height="16" rx="2" />
    <path d="M9 4.5h6M9 9h6M9 13h6" />
  </svg>,
  <svg key="clock" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>,
  <svg key="stack" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M12 3L3 8l9 5 9-5-9-5Z" />
    <path d="M3 12l9 5 9-5" />
    <path d="M3 16l9 5 9-5" />
  </svg>,
];

// Category-coded cards: the only place secondary accents appear (coral / cobalt / emerald).
const CATEGORY = [
  { color: BRAND.coral, wash: "rgba(251,45,84,0.07)" },
  { color: BRAND.cobalt, wash: "rgba(71,126,233,0.08)" },
  { color: BRAND.emerald, wash: "rgba(52,199,113,0.1)" },
];

export function ProblemSection() {
  const headingStyle = { fontSize: "clamp(2.75rem, 7.4vw, 6.625rem)", lineHeight: 0.95, letterSpacing: 0 } as const;

  return (
    <section className="relative overflow-hidden bg-white px-6 py-[100px] md:py-[160px]">
      <div className="relative z-[1] mx-auto max-w-page">
        <div className="max-w-[1120px]">
          <ScrubWords as="h2" dim={0.14} className="font-sans font-medium text-ink" style={headingStyle} segments={[{ text: "Running a business in Singapore" }]} />
          <ScrubWords
            as="h2"
            dim={0.14}
            className="font-sans font-medium text-ink"
            style={headingStyle}
            segments={[{ text: "shouldn't mean drowning", emphasis: true }, { text: "in paperwork" }]}
          />
        </div>

        <div className="mt-20 grid gap-4 md:grid-cols-3">
          {HOME_PROBLEMS.map((item, i) => (
            <ScrollReveal key={i} dir="flip" delay={i * 0.12} stiff={58} damp={11} style={{ height: "100%" }}>
              <TiltCard className="overflow-hidden rounded-card" style={{ background: CATEGORY[i % 3].wash }} max={6}>
                <div className="flex h-full flex-col p-7 md:p-9">
                  <div
                    className="mb-14 flex h-14 w-14 items-center justify-center rounded-full bg-white"
                    style={{ color: CATEGORY[i % 3].color, boxShadow: "rgba(0,0,0,0.05) 0px -4px 16px 0px" }}
                  >
                    {icons[i]}
                  </div>
                  <h3 className="font-sans text-[clamp(1.6rem,2.4vw,2.06rem)] font-medium leading-[1.15] text-ink">{item.title}</h3>
                  <p className="mt-4 font-sans text-[16px] leading-[1.5] tracking-[0.01em] text-ink-soft">{item.description}</p>
                </div>
              </TiltCard>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
