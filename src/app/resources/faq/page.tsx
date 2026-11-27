import { publicPageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/about/PageHero";
import { FAQAccordion } from "@/components/resources/FAQAccordion";
import { DotGrid } from "@/components/ui/DotGrid";
import { FAQ_ITEMS, FAQ_PAGE_CONTENT } from "@/data/resources";
import { BRAND } from "@/lib/constants";

export const metadata = publicPageMetadata({
  title: "FAQ",
  description: "Find answers to common questions about Brindavan Accounts services, processes, and how we work with clients.",
  path: "/resources/faq",
});

export default function FAQPage() {
  return (
    <main>
      <PageHero
        title={FAQ_PAGE_CONTENT.title}
        subtitle={FAQ_PAGE_CONTENT.subtitle}
        breadcrumbs={FAQ_PAGE_CONTENT.breadcrumbs}
      />

      <section className="section-shell" style={{ background: BRAND.white }}>
        <DotGrid opacity={0.4} color="#D5D5D5" size={28} />
        <div style={{ maxWidth: 740, margin: "0 auto", position: "relative", zIndex: 1 }}>
          <FAQAccordion items={FAQ_ITEMS} />
        </div>
      </section>
    </main>
  );
}
