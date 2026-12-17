import { BloodBankSection } from "@/components/home/blood-bank-section"
import { CommunityExperiencesSection } from "@/components/home/community-experiences-section"
import { ContributionCtaSection } from "@/components/home/contribution-cta-section"
import { DiagnosticDirectorySection } from "@/components/home/diagnostic-directory-section"
import { DoctorDiscoverySection } from "@/components/home/doctor-discovery-section"
import { EmergencyAssistanceSection } from "@/components/home/emergency-assistance-section"
import { FaqSection } from "@/components/home/faq-section"
import { HeroSearchSection } from "@/components/home/hero-search-section"
import { HospitalHighlightSection } from "@/components/home/hospital-highlight-section"
import { PriceComparisonSection } from "@/components/home/price-comparison-section"
import { ServiceCategoriesSection } from "@/components/home/service-categories-section"
import { TrustTransparencySection } from "@/components/home/trust-transparency-section"
import { VisitorGuideSection } from "@/components/home/visitor-guide-section"

export default function HomePage() {
  return (
    <>
      <HeroSearchSection />
      <ServiceCategoriesSection />
      <HospitalHighlightSection />
      <DoctorDiscoverySection />
      <DiagnosticDirectorySection />
      <PriceComparisonSection />
      <BloodBankSection />
      <CommunityExperiencesSection />
      <VisitorGuideSection />
      <EmergencyAssistanceSection />
      <TrustTransparencySection />
      <ContributionCtaSection />
      <FaqSection />
    </>
  )
}
