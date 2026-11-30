import Link from "next/link";

interface Breadcrumb {
  label: string;
  href?: string;
}

interface PageHeroProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: Breadcrumb[];
}

/** Inner-page opener: an oversized, tightly-led editorial headline on white. */
export function PageHero({ title, subtitle, breadcrumbs }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-white px-6 pb-16 pt-[150px] md:pb-24 md:pt-[200px]">
      <div aria-hidden className="hero-orb right-[-12%] top-[8%] h-[420px] w-[420px] md:h-[620px] md:w-[620px]" />
      <div className="relative z-[1] mx-auto max-w-page">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="enter mb-8 font-sans text-[13px] tracking-[0.03em] text-ink-soft" aria-label="Breadcrumb">
            <Link href="/" className="text-ink-soft no-underline transition-colors hover:text-signal-ink">
              Home
            </Link>
            {breadcrumbs.map((crumb, i) => (
              <span key={i}>
                <span className="mx-2 text-ash">/</span>
                {crumb.href ? (
                  <Link href={crumb.href} className="text-ink-soft no-underline transition-colors hover:text-signal-ink">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-signal-ink">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <h1 className="display-lg max-w-[1100px] font-sans text-ink" style={{ marginBottom: subtitle ? 28 : 0 }}>
          <span className="line-mask">
            <span style={{ ["--enter-delay" as string]: "80ms" }}>{title}</span>
          </span>
        </h1>
        {subtitle && (
          <p
            className="enter max-w-[620px] font-sans text-[clamp(18px,1.7vw,23px)] font-medium leading-[1.3] tracking-[0.01em] text-ink-soft"
            style={{ ["--enter-delay" as string]: "260ms" }}
          >
            {subtitle}
          </p>
        )}
        <div className="mt-14 h-px w-full bg-sand md:mt-20" />
      </div>
    </section>
  );
}
