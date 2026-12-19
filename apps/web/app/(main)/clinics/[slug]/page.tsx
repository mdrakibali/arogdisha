import { ClinicContactSection } from "@/components/clinics/profile/clinic-contact-section"
import { ClinicProfileHeader } from "@/components/clinics/profile/clinic-profile-header"
import { ClinicTestPricesSection } from "@/components/clinics/profile/clinic-test-prices-section"
import { ClinicDoctorsSection } from "@/components/clinics/profile/clinic-doctors-section"
import { ClinicReviewsSection } from "@/components/clinics/profile/clinic-reviews-section"
import { ClinicSourceSection } from "@/components/clinics/profile/clinic-source-section"
import { parsePage, type RouteQuery } from "@/lib/route-query"
import { getClinic, getClinicSections } from "@/services/clinic.service"

interface ClinicDetailPageProps {
  readonly params: Promise<{ slug: string }>
  readonly searchParams: Promise<RouteQuery>
}

export async function generateMetadata({ params }: ClinicDetailPageProps) {
  const clinic = await getClinic((await params).slug)
  return { title: `${clinic.name} | আরোগদিশা` }
}

export default async function ClinicDetailPage({
  params,
  searchParams,
}: ClinicDetailPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams])
  const clinic = await getClinic(slug)
  const { doctors, chambers, services, tests } = await getClinicSections(
    clinic.id,
    parsePage(query.doctorPage),
  )
  const pathname = `/clinics/${encodeURIComponent(slug)}`
  return (
    <>
      <ClinicProfileHeader clinic={clinic} />
      <ClinicTestPricesSection tests={tests} slug={clinic.slug} />
      <ClinicContactSection contact={clinic} />
      <ClinicDoctorsSection
        doctors={doctors}
        chambers={chambers}
        services={services}
        pathname={pathname}
        query={query}
      />
      <ClinicReviewsSection clinic={clinic} pathname={pathname} query={query} />
      <ClinicSourceSection clinic={clinic} />
    </>
  )
}
