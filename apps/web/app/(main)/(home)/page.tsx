import { Suspense } from "react"
import { HomeSkeleton } from "@/components/loading/home-skeleton"
import { BloodBankSection } from "@/components/home/blood-bank-section"
import { BloodDonorsSection } from "@/components/home/blood-donors-section"
import { CommunityPostsSection } from "@/components/home/community-posts-section"
import { ContributionCtaSection } from "@/components/home/contribution-cta-section"
import { DiagnosticDirectorySection } from "@/components/home/diagnostic-directory-section"
import { DoctorDiscoverySection } from "@/components/home/doctor-discovery-section"
import { DonorCardSection } from "@/components/home/donor-card-section"
import { EmergencyAssistanceSection } from "@/components/home/emergency-assistance-section"
import { HeroSearchSection } from "@/components/home/hero-search-section"
import { HospitalHighlightSection } from "@/components/home/hospital-highlight-section"
import { PriceComparisonSection } from "@/components/home/price-comparison-section"
import { SiteTour } from "@/components/tour/site-tour"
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
      <Suspense>
        <SiteTour />
      </Suspense>
      <SavedStrip />
      <DonorCardSection />
      <div className="draw-when-near">
        <ServiceCategoriesSection />
        <Suspense fallback={<HomeSkeleton />}>
          <HomeDirectorySections />
        </Suspense>
        <TrustTransparencySection />
        <ContributionCtaSection />
      </div>
    </>
  )
}

async function HomeDirectorySections() {
  const {
    contacts,
    hospital,
    doctors,
    todayLabel,
    clinics,
    bloodBanks,
    donors,
    posts,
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
      {donors.length ? <BloodDonorsSection donors={donors} /> : null}
      {bloodBanks.length ? <BloodBankSection banks={bloodBanks} /> : null}
      {posts.length ? <CommunityPostsSection posts={posts} /> : null}
      <BrokerWarningCallout />
      <VisitorGuideSection />
      <EmergencyAssistanceSection contacts={contacts} />
    </>
  )
}
