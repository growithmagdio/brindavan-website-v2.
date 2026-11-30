import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { DepthStage } from "@/components/ui/DepthStage";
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
      className="card-lift group flex h-full flex-col items-center justify-between px-4 py-6 text-center no-underline hover:-translate-y-1"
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
      <p className="mt-4 max-w-[18rem] font-sans text-[13px] font-medium leading-[1.45] tracking-[0.03em] text-brand-dark">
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
      <article className="card-tint h-full p-6 md:p-10">
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <span className="pill-tag !bg-white">{group.label}</span>
        </div>
        <h3 className="font-sans text-[clamp(1.75rem,2.6vw,2.06rem)] font-medium leading-[1.15] text-brand-dark">
          {group.title}
        </h3>
        <p className="mt-4 max-w-2xl font-sans text-[16px] leading-[1.5] tracking-[0.01em] text-brand-muted">
          {group.description}
        </p>

        <div
          className="mt-8 grid gap-3 sm:grid-cols-2"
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
      className={isPreview ? "rounded-[24px] bg-white px-6 py-14 shadow-lift md:px-10" : "section-shell bg-white"}
    >
      <div className={isPreview ? "mx-auto max-w-screen-content" : "section-inner"}>
        <Reveal enabled={shouldReveal}>
          <div className="max-w-4xl">
            <p className="eyebrow">{HOME_ACCREDITATIONS.eyebrow}</p>
            <h2 className="display-md mt-6 font-sans text-brand-dark">
              {HOME_ACCREDITATIONS.titlePrefix}{" "}
              <em className="font-serif font-normal not-italic text-signal">
                {HOME_ACCREDITATIONS.titleEmphasis}
              </em>{" "}
              {HOME_ACCREDITATIONS.titleSuffix}
            </h2>
            <p className="mt-6 max-w-2xl font-sans text-[clamp(17px,1.6vw,21px)] font-medium leading-[1.35] text-brand-muted">
              {HOME_ACCREDITATIONS.description}
            </p>
          </div>
        </Reveal>

        <DepthStage className="mt-16 grid gap-4 xl:grid-cols-[1.3fr_1fr]">
          {groups.map((group, index) => (
            <GroupCard key={group.title} group={group} index={index} reveal={shouldReveal} />
          ))}
        </DepthStage>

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
