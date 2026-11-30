import { publicPageMetadata } from "@/lib/seo";
import { Hero } from "@/components/home/Hero";
import { ServiceMarquee } from "@/components/home/ServiceMarquee";
import { AboutMetrics } from "@/components/home/AboutMetrics";
import { Accreditations } from "@/components/home/Accreditations";
import { ProblemSection } from "@/components/home/ProblemSection";
import { WorkflowSection } from "@/components/home/WorkflowSection";
import { ServicesGrid } from "@/components/home/ServicesGrid";
import { PortalCTA } from "@/components/home/PortalCTA";
import { Testimonials } from "@/components/home/Testimonials";
import { FAQSection } from "@/components/home/FAQSection";

export const metadata = publicPageMetadata({
  title: "Brindavan Accounts — Accounting, Tax & Compliance in Singapore",
  description: "Brindavan Accounts handles your accounting, tax filing, company incorporation, and compliance — so you can focus on growing your business in Singapore.",
  path: "/",
});

export default function Home() {
  return (
    <>
      <Hero />
      <ServiceMarquee />
      <AboutMetrics />
      <Accreditations />
      <ProblemSection />
      <WorkflowSection />
      <ServicesGrid />
      <PortalCTA />
      <Testimonials />
      <FAQSection />
    </>
  );
}
