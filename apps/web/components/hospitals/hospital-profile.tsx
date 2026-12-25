import type { HospitalDetail } from "@arogdisha/contracts"

import { ClinicTestPricesSection } from "@/components/clinics/profile/clinic-test-prices-section"
import { HospitalContactSection } from "@/components/hospitals/hospital-contact-section"
import { HospitalDirectorySections } from "@/components/hospitals/hospital-directory-sections"
import { HospitalFeedbackSection } from "@/components/hospitals/hospital-feedback-section"
import { HospitalFeesSection } from "@/components/hospitals/hospital-fees-section"
import { HospitalIdentitySection } from "@/components/hospitals/hospital-identity-section"
import { HospitalOverviewSection } from "@/components/hospitals/hospital-overview-section"
import { HospitalSectionNav } from "@/components/hospitals/hospital-section-nav"
import { HospitalVisitorGuideSection } from "@/components/hospitals/hospital-visitor-guide-section"
import { HOSPITAL_SECTIONS } from "@/constants/hospital.constant"
import type { RouteQuery } from "@/lib/route-query"
import type { getHospitalSections } from "@/services/hospital.service"

type HospitalProfileProps = {
  readonly hospital: HospitalDetail
  readonly sections: Awaited<ReturnType<typeof getHospitalSections>>
  readonly pathname: string
  readonly query: RouteQuery
}

export function HospitalProfile({
  hospital,
  sections,
  pathname,
  query,
}: HospitalProfileProps) {
  return (
    <>
      <HospitalIdentitySection hospital={hospital} />
      <HospitalSectionNav
        items={HOSPITAL_SECTIONS.filter(
          ({ id }) => id !== "tests" || sections.tests.length > 0,
        )}
      />
      <HospitalOverviewSection
        hospital={hospital}
        contacts={sections.contacts}
      />
      <HospitalDirectorySections
        departments={sections.departments}
        doctors={sections.doctors}
        services={sections.services}
        pathname={pathname}
        query={query}
      />
      <HospitalFeesSection fees={sections.fees} hospitalSlug={hospital.slug} />
      {sections.tests.length ? (
        <ClinicTestPricesSection
          id="tests"
          tests={sections.tests}
          slug={hospital.slug}
          description="সরকারি হাসপাতালে পরীক্ষার হার। যাচাই না হওয়া পর্যন্ত টাকার অঙ্ক দেখানো হয় না।"
        />
      ) : null}
      <HospitalVisitorGuideSection
        hospital={hospital}
        departments={sections.departments}
      />
      <HospitalContactSection
        hospital={hospital}
        contacts={sections.contacts}
      />
      <HospitalFeedbackSection hospital={hospital} />
    </>
  )
}
