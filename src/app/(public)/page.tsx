import { Suspense } from "react";
import { HeroSection } from "@/components/home/hero-section";
import {
  FeaturedSpecialists,
  FeaturedSpecialistsFallback,
} from "@/components/home/featured-specialists";
import {
  DepartmentGrid,
  DepartmentGridFallback,
} from "@/components/home/department-grid";
import { HowItWorks } from "@/components/home/how-it-works";
import { TrustMetrics } from "@/components/home/trust-metrics";
import { CtaBand } from "@/components/home/cta-band";
import { FaqSection } from "@/components/home/faq-section";

export default function HomePage() {
  return (
    <>
      <HeroSection />

      <Suspense fallback={<FeaturedSpecialistsFallback />}>
        <FeaturedSpecialists />
      </Suspense>

      <Suspense fallback={<DepartmentGridFallback />}>
        <DepartmentGrid />
      </Suspense>

      <HowItWorks />

      <Suspense fallback={<div className="bg-[var(--brand-deep)] px-5 py-16 text-center text-sm text-emerald-50/70">Loading live platform metrics and patient reviews…</div>}>
        <TrustMetrics />
      </Suspense>

      <FaqSection />

      <CtaBand />
    </>
  );
}
