import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { BRAND } from "@/lib/constants";
import { HOME_ACCREDITATIONS, type AccreditationGroup, type AccreditationLogo } from "@/data/homepage";

interface AccreditationsProps {
  groups?: AccreditationGroup[];
  mode?: "homepage" | "preview";
}

interface RevealProps {
  enabled: boolean;
  children: ReactNode;
  delay?: number;
}

function Reveal({ enabled, children, delay = 0 }: RevealProps) {
  if (!enabled) {
    return <>{children}</>;
  }

  return (
    <ScrollReveal delay={delay} stiff={72} damp={10}>
      {children}
    </ScrollReveal>
  );
}

function LogoCard({ logo }: { logo: AccreditationLogo }) {
  const cardMinHeight = logo.variant === "seal" ? 168 : 150;

  return (
    <Link
      href={logo.href}
      target="_blank"
      rel="noreferrer"
      aria-label={`${logo.name} website`}
      className="group flex h-full flex-col items-center justify-between rounded-[24px] px-4 py-5 text-center no-underline transition duration-300 hover:-translate-y-1"
      style={{ minHeight: cardMinHeight }}
    >
      <div className="flex flex-1 items-center justify-center px-3 py-3">
        <Image
          src={logo.src}
          alt={logo.alt}
          width={logo.width}
          height={logo.height}
          // Rendered at most maxWidth CSS px; without sizes Next requests the 3840w variant.
          sizes={`${logo.maxWidth}px`}
          className="h-auto w-auto transition duration-300 group-hover:scale-[1.03]"
          style={{
            maxWidth: logo.maxWidth,
            maxHeight: logo.variant === "seal" ? 84 : 72,
          }}
        />
      </div>
      <p className="mt-4 max-w-[18rem] font-sans text-sm font-semibold leading-7 text-brand-dark">
        {logo.name}
      </p>
    </Link>
  );
}

function GroupCard({
  group,
  index,
  reveal,
}: {
  group: AccreditationGroup;
  index: number;
  reveal: boolean;
}) {
  return (
    <Reveal enabled={reveal} delay={index * 0.12}>
      <article
        className="rounded-[32px] border border-brand-accent-border/80 p-6 md:p-8"
        style={{
          background:
            "radial-gradient(circle at top left, rgba(107,63,160,0.08), transparent 34%), linear-gradient(180deg, #FFFFFF 0%, rgba(250,250,252,0.98) 100%)",
          boxShadow: "0 18px 48px rgba(21, 16, 32, 0.08)",
        }}
      >
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <span className="pill-tag">{group.label}</span>
          <div className="h-px flex-1 min-w-16 bg-brand-accent-border/70" />
        </div>
        <h3 className="font-sans text-[clamp(1.45rem,2vw,1.9rem)] font-semibold leading-tight text-brand-dark">
          {group.title}
        </h3>
        <p className="mt-3 max-w-2xl font-sans text-[15px] leading-7 text-brand-muted">
          {group.description}
        </p>

        <div
          className="mt-8 grid gap-x-6 gap-y-8 border-t border-brand-accent-border/60 pt-7 sm:grid-cols-2"
          style={{
            gridTemplateColumns: group.logos.length === 2 ? "repeat(2, minmax(0, 1fr))" : undefined,
          }}
        >
          {group.logos.map((logo) => (
            <LogoCard key={logo.name} logo={logo} />
          ))}
        </div>
      </article>
    </Reveal>
  );
}

export function Accreditations({ groups = HOME_ACCREDITATIONS.groups, mode = "homepage" }: AccreditationsProps) {
  const isPreview = mode === "preview";
  const shouldReveal = !isPreview;

  return (
    <section
      className={isPreview ? "rounded-[40px] border border-brand-accent-border/80 px-6 py-14 md:px-10" : "section-shell bg-white"}
      style={{
        background: isPreview
          ? "linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(250,246,255,0.88) 100%)"
          : "linear-gradient(180deg, #FFFFFF 0%, #FAFAFC 100%)",
      }}
    >
      <div className={isPreview ? "mx-auto max-w-screen-content" : "section-inner"}>
        <Reveal enabled={shouldReveal}>
          <div className="mx-auto max-w-3xl text-center">
            <p className="eyebrow justify-center">{HOME_ACCREDITATIONS.eyebrow}</p>
            <h2 className="mt-4 font-sans text-[clamp(2rem,4vw,3.25rem)] font-bold leading-[1.08] text-brand-dark">
              {HOME_ACCREDITATIONS.titlePrefix}{" "}
              <em className="font-serif font-normal italic text-brand-accent">
                {HOME_ACCREDITATIONS.titleEmphasis}
              </em>{" "}
              {HOME_ACCREDITATIONS.titleSuffix}
            </h2>
            <p className="mx-auto mt-5 max-w-2xl font-sans text-[16px] leading-8 text-brand-muted">
              {HOME_ACCREDITATIONS.description}
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-6 xl:grid-cols-[1.3fr_1fr]">
          {groups.map((group, index) => (
            <GroupCard key={group.title} group={group} index={index} reveal={shouldReveal} />
          ))}
        </div>

        <div className="mt-8 text-center">
          <p
            className="mx-auto max-w-3xl font-sans text-sm leading-7"
            style={{ color: BRAND.muted }}
          >
            Logos belong to their respective organizations and are used here to reflect Brindavan Accounts&apos;
            current professional memberships and accreditation relationships.
          </p>
        </div>
      </div>
    </section>
  );
}
