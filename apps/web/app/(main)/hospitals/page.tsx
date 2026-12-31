import type { Metadata } from "next"
import { HospitalProfile } from "@/components/hospitals/hospital-profile"
import { HospitalUnavailable } from "@/components/hospitals/hospital-unavailable"
import { OtherHospitalsSection } from "@/components/hospitals/other-hospitals-section"
import { parsePage, type RouteQuery } from "@/lib/route-query"
import { publicPageMetadata } from "@/lib/seo"
import {
  getHospitalIfPublished,
  getHospitalSections,
  getOtherHospitals,
} from "@/services/hospital.service"

export async function generateMetadata(): Promise<Metadata> {
  const hospital = await getHospitalIfPublished()
  return publicPageMetadata({
    title: hospital ? `${hospital.name} | আরোগদিশা` : "হাসপাতাল | আরোগদিশা",
    description:
      hospital?.overview ??
      "ঠাকুরগাঁও জেলার সরকারি ও স্থানীয় হাসপাতালের বিভাগ, যোগাযোগ ও ভিজিটর গাইড।",
    path: "/hospitals",
  })
}

export default async function HospitalsPage({
  searchParams,
}: {
  searchParams: Promise<RouteQuery>
}) {
  const query = await searchParams
  const hospital = await getHospitalIfPublished()
  if (!hospital) return <HospitalUnavailable />
  const [sections, others] = await Promise.all([
    getHospitalSections(parsePage(query.page), hospital.slug),
    getOtherHospitals(hospital.slug),
  ])

  return (
    <>
      <HospitalProfile
        hospital={hospital}
        sections={sections}
        pathname="/hospitals"
        query={query}
      />
      <OtherHospitalsSection hospitals={others} />
    </>
  )
}
