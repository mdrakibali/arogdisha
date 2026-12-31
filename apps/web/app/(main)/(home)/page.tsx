import type { Metadata } from "next"
import { Suspense } from "react"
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
import { JsonLd } from "@/components/shared/json-ld"
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  SITE_NAME,
  absoluteUrl,
  publicPageMetadata,
} from "@/lib/seo"
import { getHome } from "@/services/home.service"

export function generateMetadata(): Metadata {
  return publicPageMetadata({
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    path: "/",
  })
}

export default async function HomePage() {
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
  const homeUrl = absoluteUrl("/")
  const logoUrl = absoluteUrl("/images/brand/arogdisha-logo.webp")

  return (
    <>
      {homeUrl ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                name: SITE_NAME,
                url: homeUrl,
                inLanguage: "bn-BD",
                description: DEFAULT_DESCRIPTION,
                potentialAction: {
                  "@type": "SearchAction",
                  target: `${homeUrl}/search?q={search_term_string}`,
                  "query-input": "required name=search_term_string",
                },
              },
              {
                "@type": "Organization",
                name: SITE_NAME,
                url: homeUrl,
                ...(logoUrl ? { logo: logoUrl } : {}),
                description: DEFAULT_DESCRIPTION,
              },
            ],
          }}
        />
      ) : null}
      <HeroSearchSection />
      <Suspense>
        <SiteTour />
      </Suspense>
      <SavedStrip />
      <DonorCardSection />
      {/* Render directory sections synchronously with the document to avoid
          mid-stream footer layout shifts above `footer.bg-primary`. */}
      <div className="draw-when-near">
        <ServiceCategoriesSection />
        {hospital ? <HospitalHighlightSection hospital={hospital} /> : null}
        {doctors.length ? (
          <DoctorDiscoverySection doctors={doctors} todayLabel={todayLabel} />
        ) : null}
        {clinics.length ? (
          <DiagnosticDirectorySection centers={clinics} />
        ) : null}
        {prices.length ? <PriceComparisonSection rows={prices} /> : null}
        {donors.length ? <BloodDonorsSection donors={donors} /> : null}
        {bloodBanks.length ? <BloodBankSection banks={bloodBanks} /> : null}
        {posts.length ? <CommunityPostsSection posts={posts} /> : null}
        <BrokerWarningCallout />
        <VisitorGuideSection />
        <EmergencyAssistanceSection contacts={contacts} />
        <TrustTransparencySection />
        <ContributionCtaSection />
      </div>
    </>
  )
}
