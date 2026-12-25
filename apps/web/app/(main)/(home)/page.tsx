import { Suspense } from "react"
import { HomeSkeleton } from "@/components/loading/home-skeleton"
import { BloodBankSection } from "@/components/home/blood-bank-section"
import { ContributionCtaSection } from "@/components/home/contribution-cta-section"
import { DiagnosticDirectorySection } from "@/components/home/diagnostic-directory-section"
import { DoctorDiscoverySection } from "@/components/home/doctor-discovery-section"
import { EmergencyAssistanceSection } from "@/components/home/emergency-assistance-section"
import { HeroSearchSection } from "@/components/home/hero-search-section"
import { HospitalHighlightSection } from "@/components/home/hospital-highlight-section"
import { PriceComparisonSection } from "@/components/home/price-comparison-section"
import { SavedStrip } from "@/components/home/saved-strip"
import { ServiceCategoriesSection } from "@/components/home/service-categories-section"
import { TrustTransparencySection } from "@/components/home/trust-transparency-section"
import { VisitorGuideSection } from "@/components/home/visitor-guide-section"

import { BrokerWarningCallout } from "@/components/shared/broker-warning-callout"
import { getHome } from "@/services/home.service"

export default function HomePage() {
  return (
    <>
      <HeroSearchSection />
      <SavedStrip />
      <ServiceCategoriesSection />
      <BrokerWarningCallout />
      <Suspense fallback={<HomeSkeleton />}>
        <HomeDirectorySections />
      </Suspense>
      <TrustTransparencySection />
      <ContributionCtaSection />
    </>
  )
}

async function HomeDirectorySections() {
  const {
    summary,
    hospital,
    doctors,
    todayLabel,
    clinics,
    bloodBanks,
    prices,
  } = await getHome()
  return (
    <>
      {hospital ? <HospitalHighlightSection hospital={hospital} /> : null}
      {doctors.length ? (
        <DoctorDiscoverySection doctors={doctors} todayLabel={todayLabel} />
      ) : null}
      {clinics.length ? <DiagnosticDirectorySection centers={clinics} /> : null}
      {prices.length ? <PriceComparisonSection rows={prices} /> : null}
      {bloodBanks.length ? <BloodBankSection banks={bloodBanks} /> : null}
      <VisitorGuideSection />
      <EmergencyAssistanceSection
        contacts={summary.featuredEmergencyContacts}
      />
    </>
  )
}
