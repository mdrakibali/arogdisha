import { HospitalProfile } from "@/components/hospitals/hospital-profile"
import { OtherHospitalsSection } from "@/components/hospitals/other-hospitals-section"
import { parsePage, type RouteQuery } from "@/lib/route-query"
import {
  getHospital,
  getHospitalSections,
  getOtherHospitals,
} from "@/services/hospital.service"

type HospitalPageProps = {
  params: Promise<{ slug: string }>
  searchParams: Promise<RouteQuery>
}

export async function generateMetadata({ params }: HospitalPageProps) {
  const { slug } = await params
  const hospital = await getHospital(slug)
  return { title: `${hospital.name} | আরোগদিশা` }
}

export default async function HospitalPage({
  params,
  searchParams,
}: HospitalPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams])
  const [hospital, sections, others] = await Promise.all([
    getHospital(slug),
    getHospitalSections(parsePage(query.page), slug),
    getOtherHospitals(slug),
  ])

  return (
    <>
      <HospitalProfile
        hospital={hospital}
        sections={sections}
        pathname={`/hospitals/${encodeURIComponent(slug)}`}
        query={query}
      />
      <OtherHospitalsSection hospitals={others} />
    </>
  )
}
