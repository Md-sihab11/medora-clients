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

      <TrustMetrics />

      <CtaBand />
    </>
  );
}
