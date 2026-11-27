import { publicPageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/about/PageHero";
import { TestimonialCard } from "@/components/about/TestimonialCard";
import { DotGrid } from "@/components/ui/DotGrid";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { ABOUT_PAGE_CONTENT, TESTIMONIALS } from "@/data/about";
import { BRAND } from "@/lib/constants";

export const metadata = publicPageMetadata({
  title: "Testimonials",
  description: "Read what businesses say about working with Brindavan Accounts for accounting, tax, and compliance support in Singapore.",
  path: "/about/testimonials",
});

export default function TestimonialsPage() {
  const copy = ABOUT_PAGE_CONTENT.testimonials;

  return (
    <main>
      <PageHero title={copy.title} subtitle={copy.subtitle} breadcrumbs={copy.breadcrumbs} />

      <section className="section-shell" style={{ background: BRAND.white }}>
        <DotGrid opacity={0.4} color="#D5D5D5" size={28} />
        <div className="section-inner">
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {TESTIMONIALS.map((testimonial, index) => (
              <ScrollReveal key={`${testimonial.name}-${index}`} delay={index * 0.07} stiff={70} damp={10}>
                <TestimonialCard testimonial={testimonial} />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
