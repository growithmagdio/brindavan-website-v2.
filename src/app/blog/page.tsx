import { publicPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { PageHero } from "@/components/about/PageHero";
import { DotGrid } from "@/components/ui/DotGrid";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { BLOG_POSTS, BLOG_PAGE_CONTENT } from "@/data/blog";
import { BRAND } from "@/lib/constants";

export const metadata = publicPageMetadata({
  title: "Blog",
  description: "Insights on accounting, tax, and business compliance in Singapore from Brindavan Accounts.",
  path: "/blog",
});

export default function BlogPage() {
  return (
    <main>
      <PageHero
        title={BLOG_PAGE_CONTENT.title}
        subtitle={BLOG_PAGE_CONTENT.subtitle}
        breadcrumbs={BLOG_PAGE_CONTENT.breadcrumbs}
      />

      <section className="section-shell" style={{ background: BRAND.white }}>
        <DotGrid opacity={0.38} color="#D5D5D5" size={28} />
        <div className="section-inner" style={{ maxWidth: 900 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {BLOG_POSTS.map((post, index) => (
              <ScrollReveal key={post.slug} delay={index * 0.06} stiff={70} damp={10}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="surface-card block"
                  style={{ textDecoration: "none" }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                    <span className="pill-tag">{post.category}</span>
                    <span className="font-sans text-xs text-brand-muted">
                      {new Date(post.date).toLocaleDateString("en-SG", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  <h2 className="font-sans text-xl font-semibold text-brand-dark" style={{ lineHeight: 1.3 }}>
                    {post.title}
                  </h2>
                  <p className="mt-3 font-sans text-[15px] leading-7 text-brand-muted">{post.excerpt}</p>
                  <span className="mt-5 inline-flex items-center gap-2 font-sans text-sm font-semibold text-brand-accent">
                    Read more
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
