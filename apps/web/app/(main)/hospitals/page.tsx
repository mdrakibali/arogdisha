import { HOSPITAL_SECTIONS } from "@/constants/hospital.constant"
import { HospitalDirectorySections } from "@/components/hospitals/hospital-directory-sections"
import { HospitalContactSection } from "@/components/hospitals/hospital-contact-section"
import { HospitalFeedbackSection } from "@/components/hospitals/hospital-feedback-section"
import { HospitalFeesSection } from "@/components/hospitals/hospital-fees-section"
import { HospitalIdentitySection } from "@/components/hospitals/hospital-identity-section"
import { HospitalOverviewSection } from "@/components/hospitals/hospital-overview-section"
import { HospitalSectionNav } from "@/components/hospitals/hospital-section-nav"
import { HospitalVisitorGuideSection } from "@/components/hospitals/hospital-visitor-guide-section"

import { HospitalUnavailable } from "@/components/hospitals/hospital-unavailable"
import {
  getHospitalIfPublished,
  getHospitalSections,
} from "@/services/hospital.service"
import { parsePage, type RouteQuery } from "@/lib/route-query"

export async function generateMetadata() {
  const hospital = await getHospitalIfPublished()
  return {
    title: hospital ? `${hospital.name} | আরোগদিশা` : "হাসপাতাল | আরোগদিশা",
  }
}

export default async function HospitalsPage({
  searchParams,
}: {
  searchParams: Promise<RouteQuery>
}) {
  const query = await searchParams
  const record = await getHospitalIfPublished()
  if (!record) return <HospitalUnavailable />
  const sections = await getHospitalSections(parsePage(query.page))

  return (
    <>
      <HospitalIdentitySection hospital={record} />
      <HospitalSectionNav items={HOSPITAL_SECTIONS} />
      <HospitalOverviewSection hospital={record} contacts={sections.contacts} />
      <HospitalDirectorySections
        departments={sections.departments}
        doctors={sections.doctors}
        services={sections.services}
        query={query}
      />
      <HospitalFeesSection fees={sections.fees} />
      <HospitalVisitorGuideSection
        hospital={record}
        departments={sections.departments}
      />
      <HospitalContactSection hospital={record} contacts={sections.contacts} />
      <HospitalFeedbackSection hospital={record} />
    </>
  )
}
