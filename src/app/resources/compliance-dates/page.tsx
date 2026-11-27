import { publicPageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/about/PageHero";
import { DotGrid } from "@/components/ui/DotGrid";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { COMPLIANCE_DATES, COMPLIANCE_PAGE_CONTENT } from "@/data/resources";
import { BRAND } from "@/lib/constants";

export const metadata = publicPageMetadata({
  title: "Compliance Dates",
  description: "Key filing deadlines for Singapore companies based on financial year end, including IRAS and ACRA deadlines.",
  path: "/resources/compliance-dates",
});

export default function ComplianceDatesPage() {
  return (
    <main>
      <PageHero
        title={COMPLIANCE_PAGE_CONTENT.title}
        subtitle={COMPLIANCE_PAGE_CONTENT.subtitle}
        breadcrumbs={COMPLIANCE_PAGE_CONTENT.breadcrumbs}
      />

      <section className="section-shell" style={{ background: BRAND.white }}>
        <DotGrid opacity={0.38} color="#D5D5D5" size={28} />
        <div className="section-inner" style={{ maxWidth: 900 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
            {COMPLIANCE_DATES.map((period, index) => (
              <ScrollReveal key={period.fye} delay={index * 0.08} stiff={70} damp={10}>
                <div className="surface-card">
                  <h2 className="font-sans text-xl font-semibold text-brand-dark" style={{ marginBottom: 6 }}>
                    FYE: {period.fye}
                  </h2>
                  <p className="font-sans text-sm text-brand-muted" style={{ marginBottom: 20 }}>
                    {period.description}
                  </p>
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                      <thead>
                        <tr style={{ borderBottom: `2px solid ${BRAND.accentBorder}` }}>
                          <th className="font-sans font-semibold" style={{ textAlign: "left", padding: "10px 12px", color: BRAND.dark }}>
                            Filing Item
                          </th>
                          <th className="font-sans font-semibold" style={{ textAlign: "left", padding: "10px 12px", color: BRAND.dark }}>
                            Deadline
                          </th>
                          <th className="font-sans font-semibold" style={{ textAlign: "left", padding: "10px 12px", color: BRAND.dark }}>
                            Authority
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {period.entries.map((entry, i) => (
                          <tr
                            key={entry.item}
                            style={{
                              borderBottom: "1px solid #E8E8E8",
                              background: i % 2 === 0 ? BRAND.white : BRAND.lightBg,
                            }}
                          >
                            <td className="font-sans" style={{ padding: "12px", color: BRAND.dark }}>
                              {entry.item}
                            </td>
                            <td className="font-sans font-medium" style={{ padding: "12px", color: BRAND.accent }}>
                              {entry.deadline}
                            </td>
                            <td className="font-sans" style={{ padding: "12px", color: BRAND.muted }}>
                              {entry.authority}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <div className="mt-12 text-center">
            <p className="font-sans text-sm text-brand-muted" style={{ maxWidth: 600, margin: "0 auto", lineHeight: 1.7 }}>
              Deadlines may vary based on extensions or special circumstances. Contact us for guidance specific to your company&apos;s filing calendar.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
