import { publicPageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/about/PageHero";
import { DotGrid } from "@/components/ui/DotGrid";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { DOWNLOAD_ITEMS, DOWNLOADS_PAGE_CONTENT } from "@/data/resources";
import { BRAND } from "@/lib/constants";

export const metadata = publicPageMetadata({
  title: "Downloads",
  description: "Download forms, templates, and checklists commonly used in Brindavan Accounts client engagements.",
  path: "/resources/downloads",
});

export default function DownloadsPage() {
  return (
    <main>
      <PageHero
        title={DOWNLOADS_PAGE_CONTENT.title}
        subtitle={DOWNLOADS_PAGE_CONTENT.subtitle}
        breadcrumbs={DOWNLOADS_PAGE_CONTENT.breadcrumbs}
      />

      <section className="section-shell" style={{ background: BRAND.white }}>
        <DotGrid opacity={0.38} color="#D5D5D5" size={28} />
        <div className="section-inner">
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {DOWNLOAD_ITEMS.map((item, index) => (
              <ScrollReveal key={item.filename} delay={index * 0.05} stiff={70} damp={10}>
                <div className="surface-card h-full" style={{ display: "flex", flexDirection: "column" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 12,
                        background: BRAND.accentBg,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                      </svg>
                    </div>
                    <span className="pill-tag">{item.fileType}</span>
                  </div>
                  <h3 className="font-sans text-lg font-semibold text-brand-dark">{item.title}</h3>
                  <p className="mt-3 font-sans text-[14px] leading-6 text-brand-muted" style={{ flex: 1 }}>
                    {item.description}
                  </p>
                  <a
                    href={`/downloads/${item.filename}`}
                    download
                    className="mt-5 inline-flex items-center gap-2 font-sans text-sm font-semibold text-brand-accent"
                    style={{ textDecoration: "none" }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={BRAND.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    Download
                  </a>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
