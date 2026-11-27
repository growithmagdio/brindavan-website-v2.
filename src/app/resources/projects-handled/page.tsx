import { publicPageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/about/PageHero";
import { DotGrid } from "@/components/ui/DotGrid";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { PROJECTS_HANDLED, PROJECTS_PAGE_CONTENT } from "@/data/resources";
import { BRAND } from "@/lib/constants";

export const metadata = publicPageMetadata({
  title: "Projects Handled",
  description: "A selection of notable engagements that highlight the range and depth of Brindavan Accounts' work.",
  path: "/resources/projects-handled",
});

export default function ProjectsHandledPage() {
  const major = PROJECTS_HANDLED.filter((p) => p.category === "major");
  const minor = PROJECTS_HANDLED.filter((p) => p.category === "minor");

  return (
    <main>
      <PageHero
        title={PROJECTS_PAGE_CONTENT.title}
        subtitle={PROJECTS_PAGE_CONTENT.subtitle}
        breadcrumbs={PROJECTS_PAGE_CONTENT.breadcrumbs}
      />

      <section className="section-shell" style={{ background: BRAND.white }}>
        <DotGrid opacity={0.38} color="#D5D5D5" size={28} />
        <div className="section-inner">
          <div style={{ marginBottom: 48 }}>
            <p className="eyebrow">Major Assignments</p>
            <h2 className="section-title mt-4">Engagements that defined our capabilities</h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {major.map((project, index) => (
              <ScrollReveal key={project.title} delay={index * 0.06} stiff={70} damp={10}>
                <div className="surface-card h-full">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                    <h3 className="font-sans text-lg font-semibold text-brand-dark">{project.title}</h3>
                    {project.value && <span className="pill-tag">{project.value}</span>}
                  </div>
                  <p className="font-sans text-[14px] leading-7 text-brand-muted">{project.description}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <div style={{ marginTop: 64, marginBottom: 48 }}>
            <p className="eyebrow">Ongoing & Supporting Work</p>
            <h2 className="section-title mt-4">Day-to-day operations that keep businesses running</h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {minor.map((project, index) => (
              <ScrollReveal key={project.title} delay={index * 0.04} stiff={70} damp={10}>
                <div className="surface-card h-full">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                    <h3 className="font-sans text-base font-semibold text-brand-dark">{project.title}</h3>
                    {project.value && <span className="pill-tag" style={{ fontSize: "0.75rem" }}>{project.value}</span>}
                  </div>
                  <p className="font-sans text-[14px] leading-7 text-brand-muted">{project.description}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
