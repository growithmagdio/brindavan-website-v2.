import { publicPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { PageHero } from "@/components/about/PageHero";
import { DotGrid } from "@/components/ui/DotGrid";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { RESOURCES_PAGE_CONTENT, RESOURCE_HUB_CARDS } from "@/data/resources";
import { BRAND } from "@/lib/constants";

export const metadata = publicPageMetadata({
  title: "Resources",
  description: "Access FAQs, downloadable forms, compliance deadlines, and more to support your business in Singapore.",
  path: "/resources",
});

const ICONS: Record<string, React.ReactNode> = {
  question: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  download: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  ),
  calendar: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  globe: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
    </svg>
  ),
  briefcase: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" />
    </svg>
  ),
  lock: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0110 0v4" />
    </svg>
  ),
};

export default function ResourcesPage() {
  return (
    <main>
      <PageHero
        title={RESOURCES_PAGE_CONTENT.title}
        subtitle={RESOURCES_PAGE_CONTENT.subtitle}
        breadcrumbs={RESOURCES_PAGE_CONTENT.breadcrumbs}
      />

      <section className="section-shell" style={{ background: BRAND.white }}>
        <DotGrid opacity={0.38} color="#D5D5D5" size={28} />
        <div className="section-inner">
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {RESOURCE_HUB_CARDS.map((card, index) => (
              <ScrollReveal key={card.title} delay={index * 0.05} stiff={70} damp={10}>
                <Link
                  href={card.href}
                  className="surface-card block h-full"
                  style={{ textDecoration: "none" }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 14,
                      background: BRAND.accentBg,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: 18,
                    }}
                  >
                    {ICONS[card.icon]}
                  </div>
                  <h3 className="font-sans text-xl font-semibold text-brand-dark">{card.title}</h3>
                  <p className="mt-4 font-sans text-[15px] leading-7 text-brand-muted">{card.description}</p>
                  <span className="mt-6 inline-flex items-center gap-2 font-sans text-sm font-semibold text-brand-accent">
                    Explore
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                      <path d="M3 8h10M9 4l4 4-4 4" stroke={BRAND.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
