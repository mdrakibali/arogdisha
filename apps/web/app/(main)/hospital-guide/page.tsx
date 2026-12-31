import type { Metadata } from "next"
import { Navigation, Phone } from "lucide-react"

import { LinkButton } from "@/components/shared/link-button"
import { GuideDepartmentsSection } from "@/components/hospital-guide/guide-departments-section"
import { GuidePreparationSection } from "@/components/hospital-guide/guide-preparation-section"
import { GuideQuickContactsSection } from "@/components/hospital-guide/guide-quick-contacts-section"
import { GuideRoute } from "@/components/hospital-guide/guide-route"
import { GuideStepsSection } from "@/components/hospital-guide/guide-steps-section"
import { BrokerWarningCallout } from "@/components/shared/broker-warning-callout"
import { PageBanner } from "@/components/shared/page-banner"
import {
  DEFAULT_GUIDE_NEED,
  GUIDE_NEEDS,
} from "@/constants/hospital-guide.constant"
import { phoneHref } from "@/lib/public-display"
import {
  getHospitalIfPublished,
  getHospitalSections,
} from "@/services/hospital.service"
import { directionsLink } from "@/lib/directions-link"
import { publicPageMetadata } from "@/lib/seo"

export function generateMetadata(): Metadata {
  return publicPageMetadata({
    title: "হাসপাতালে যাওয়ার গাইড | আরোগদিশা",
    description:
      "ডাক্তার দেখানো, টেস্ট, ওষুধ বা জরুরি অবস্থা—হাসপাতালে কোন ধাপের পর কী করবেন, ছবিসহ সহজ গাইড।",
    path: "/hospital-guide",
  })
}

export default async function HospitalGuidePage({
  searchParams,
}: {
  searchParams: Promise<{ need?: string | string[] }>
}) {
  const [{ need }, hospital] = await Promise.all([
    searchParams,
    getHospitalIfPublished(),
  ])
  const sections = hospital
    ? await getHospitalSections(1, hospital.slug)
    : undefined
  const directions = hospital
    ? directionsLink({ ...hospital.location, slug: hospital.slug })
    : null
  const phone = phoneHref(sections?.contacts.hospitalPhonePrimary)
  const initialNeedId = GUIDE_NEEDS.some(({ id }) => id === need)
    ? String(need)
    : DEFAULT_GUIDE_NEED

  return (
    <>
      <PageBanner
        headingId="hospital-guide-heading"
        title="হাসপাতালে কোথায় যাবেন, কী করবেন"
        description="দরকারটা বেছে নিন। দিশা আপনাকে এক ধাপ এক ধাপ করে পথ দেখাবে।"
        breadcrumbs={[
          { label: "হোম", href: "/" },
          { label: "হাসপাতাল", href: "/hospitals" },
          { label: "ভিজিটর গাইড" },
        ]}
        illustration="banner-guide"
      >
        {directions || phone ? (
          <div className="flex flex-wrap gap-2.5 pt-1">
            {directions ? (
              <LinkButton {...directions} variant="action" size="lg">
                হাসপাতালে যাওয়ার পথ
                <Navigation className="size-4" aria-hidden="true" />
              </LinkButton>
            ) : null}
            {phone ? (
              <LinkButton href={phone} variant="outline" size="lg">
                <Phone className="size-4" aria-hidden="true" />
                হাসপাতালে কল করুন
              </LinkButton>
            ) : null}
          </div>
        ) : null}
      </PageBanner>
      <GuideRoute
        key={initialNeedId}
        needs={GUIDE_NEEDS}
        initialNeedId={initialNeedId}
      />
      <BrokerWarningCallout />
      {hospital ? (
        <GuideStepsSection
          hospitalName={hospital.name}
          steps={hospital.visitorSteps}
        />
      ) : null}
      <GuideDepartmentsSection departments={sections?.departments ?? []} />
      <GuidePreparationSection />
      <GuideQuickContactsSection />
    </>
  )
}
