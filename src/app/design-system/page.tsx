import { publicPageMetadata } from "@/lib/seo";
import Script from "next/script";
import { Accreditations } from "@/components/home/Accreditations";

export const metadata = {
  ...publicPageMetadata({
    title: "Design System",
    description: "Internal reference page for Brindavan Accounts design tokens and shared UI primitives.",
    path: "/design-system",
  }),
  robots: { index: false, follow: false },
};

const tokenGroups = [
  {
    title: "Brand",
    items: [
      { label: "Accent", value: "#6B3FA0" },
      { label: "Accent Light", value: "#8B5FC0" },
      { label: "Accent Dark", value: "#4A2580" },
      { label: "Accent Background", value: "#F5F0FA" },
    ],
  },
  {
    title: "Neutrals",
    items: [
      { label: "Ink", value: "#1A1A1A" },
      { label: "Muted", value: "#66637A" },
      { label: "Soft", value: "#7F7B92" },
      { label: "Surface", value: "#FAFAFC" },
    ],
  },
];

export default function DesignSystemPage() {
  return (
    <main className="min-h-screen bg-brand-light-bg px-6 pb-24 pt-40">
      <div className="mx-auto max-w-screen-xl space-y-12">
        <section className="space-y-4">
          <p className="eyebrow">Internal Reference</p>
          <h1 className="section-title max-w-3xl">
            Brindavan Accounts design tokens, typography, and reusable UI patterns.
          </h1>
          <p className="section-copy max-w-2xl">
            This page is for QA while finishing the Cycle 1 and 2 frontend pass. It is intentionally not linked in the public navigation.
          </p>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          {tokenGroups.map((group) => (
            <div key={group.title} className="surface-card space-y-4">
              <h2 className="font-sans text-2xl font-semibold text-brand-dark">{group.title}</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {group.items.map((item) => (
                  <div key={item.label} className="rounded-2xl border border-brand-accent-border bg-white p-4">
                    <div className="mb-3 h-20 rounded-xl border border-black/5" style={{ background: item.value }} />
                    <p className="font-sans text-sm font-semibold text-brand-dark">{item.label}</p>
                    <p className="font-mono text-xs text-brand-muted">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="surface-card space-y-5">
            <p className="eyebrow">Typography</p>
            <h2 className="section-title">
              Display typography uses{" "}
              <em className="font-serif italic font-normal text-brand-accent">DM Serif Display</em>{" "}
              while body copy stays in DM Sans.
            </h2>
            <p className="section-copy">
              The goal is a warm, premium editorial tone with practical business clarity. Headings can lean expressive, but supporting text should stay highly legible.
            </p>
          </div>

          <div className="surface-card space-y-4">
            <p className="eyebrow">Actions</p>
            <div className="flex flex-wrap gap-3">
              <span className="cta-primary">Primary CTA</span>
              <span className="cta-secondary">Secondary CTA</span>
              <span className="pill-tag">Eyebrow Tag</span>
            </div>
            <div className="surface-card-soft">
              <p className="font-sans text-sm leading-7 text-brand-muted">
                Reusable surfaces should feel soft, elevated, and lightly editorial rather than generic SaaS cards.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-5">
          <div className="space-y-3">
            <p className="eyebrow">Sandbox Preview</p>
            <h2 className="section-title max-w-3xl">
              Accreditation section mockup for the homepage trust block.
            </h2>
            <p className="section-copy max-w-2xl">
              This preview uses the same reusable component and local logo assets that now render on the homepage, so design review here reflects production output.
            </p>
          </div>
          <Accreditations mode="preview" />
        </section>
      </div>
      {process.env.NODE_ENV !== "production" ? (
        <Script src="https://mcp.figma.com/mcp/html-to-design/capture.js" strategy="afterInteractive" />
      ) : null}
    </main>
  );
}
