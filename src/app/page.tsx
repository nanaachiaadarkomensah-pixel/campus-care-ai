import { Hero } from "@/components/landing/hero";
import { StatsBand } from "@/components/landing/stats-band";
import { Features } from "@/components/landing/features";
import { TriageTiers } from "@/components/landing/triage-tiers";
import { HowItWorks } from "@/components/landing/how-it-works";
import { SafetySection } from "@/components/landing/safety-section";
import { CtaSection } from "@/components/landing/cta-section";

export default function HomePage() {
  return (
    <>
      <Hero />
      <StatsBand />
      <Features />
      <TriageTiers />
      <HowItWorks />
      <SafetySection />
      <CtaSection />
    </>
  );
}
