import { publicPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/about/PageHero";
import { DotGrid } from "@/components/ui/DotGrid";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { BLOG_POSTS, getBlogPostBySlug } from "@/data/blog";
import { BRAND } from "@/lib/constants";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return { title: "Post Not Found" };

  return publicPageMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    article: true,
  });
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <main>
      <PageHero
        title={post.title}
        subtitle={`${post.author} · ${new Date(post.date).toLocaleDateString("en-SG", { year: "numeric", month: "long", day: "numeric" })}`}
        breadcrumbs={[
          { label: "Blog", href: "/blog" },
          { label: post.title },
        ]}
      />

      <section className="section-shell" style={{ background: BRAND.white }}>
        <DotGrid opacity={0.38} color="#D5D5D5" size={28} />
        <div className="section-inner" style={{ maxWidth: 740 }}>
          <ScrollReveal>
            <article>
              {post.content.map((paragraph, i) => (
                <p
                  key={i}
                  className="font-sans text-[16px]"
                  style={{ color: BRAND.dark, lineHeight: 1.85, marginBottom: 24 }}
                >
                  {paragraph}
                </p>
              ))}

              {post.highlights && post.highlights.length > 0 && (
                <div
                  className="surface-card"
                  style={{
                    marginTop: 40,
                    background: `linear-gradient(180deg, ${BRAND.accentBg}, white)`,
                    borderColor: BRAND.accentBorder,
                  }}
                >
                  <h2 className="font-sans text-lg font-semibold text-brand-dark" style={{ marginBottom: 16 }}>
                    Key Highlights
                  </h2>
                  <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                    {post.highlights.map((highlight, i) => (
                      <li
                        key={i}
                        className="font-sans text-[15px]"
                        style={{
                          color: BRAND.dark,
                          lineHeight: 1.7,
                          padding: "8px 0",
                          borderBottom: i < post.highlights!.length - 1 ? "1px solid #E8E8E8" : "none",
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 10,
                        }}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ marginTop: 3, flexShrink: 0 }}>
                          <path d="M20 6L9 17l-5-5" stroke={BRAND.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {highlight}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          </ScrollReveal>

          <ScrollReveal delay={0.15}>
            <div
              className="surface-card"
              style={{
                marginTop: 56,
                textAlign: "center",
                background: BRAND.accentBg,
                borderColor: BRAND.accentBorder,
              }}
            >
              <h2 className="font-sans text-xl font-semibold text-brand-dark">
                Need help incorporating a company in Singapore?
              </h2>
              <p className="mt-3 font-sans text-[15px] text-brand-muted" style={{ lineHeight: 1.7, maxWidth: 500, margin: "12px auto 0" }}>
                Brindavan Accounts handles company incorporation, compliance, and ongoing support so you can focus on growing your business.
              </p>
              <Link href="/contact" className="cta-primary" style={{ marginTop: 24 }}>
                Get in Touch
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </main>
  );
}
