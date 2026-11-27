import Link from "next/link";
import { BRAND } from "@/lib/constants";

interface Breadcrumb {
  label: string;
  href?: string;
}

interface PageHeroProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: Breadcrumb[];
}

export function PageHero({ title, subtitle, breadcrumbs }: PageHeroProps) {
  return (
    <section
      style={{
        background: BRAND.accentBg,
        padding: "140px 24px 60px",
        textAlign: "center",
      }}
    >
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav
          className="font-sans text-sm"
          style={{ marginBottom: 20, color: BRAND.muted }}
          aria-label="Breadcrumb"
        >
          <Link href="/" style={{ color: BRAND.muted, textDecoration: "none" }}>
            Home
          </Link>
          {breadcrumbs.map((crumb, i) => (
            <span key={i}>
              <span style={{ margin: "0 8px" }}>&rsaquo;</span>
              {crumb.href ? (
                <Link
                  href={crumb.href}
                  style={{ color: BRAND.muted, textDecoration: "none" }}
                >
                  {crumb.label}
                </Link>
              ) : (
                <span style={{ color: BRAND.dark }}>{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>
      )}
      <h1
        className="font-sans font-bold"
        style={{
          fontSize: "clamp(32px, 5vw, 52px)",
          color: BRAND.dark,
          lineHeight: 1.15,
          marginBottom: subtitle ? 16 : 0,
        }}
      >
        {title}
      </h1>
      {subtitle && (
        <p
          className="font-sans"
          style={{
            fontSize: "clamp(16px, 2vw, 19px)",
            color: BRAND.muted,
            maxWidth: 600,
            margin: "0 auto",
            lineHeight: 1.6,
          }}
        >
          {subtitle}
        </p>
      )}
    </section>
  );
}
