import { DoctorChambersSection } from "@/components/doctors/profile/doctor-chambers-section"
import { DoctorProfileHeader } from "@/components/doctors/profile/doctor-profile-header"
import { DoctorQualificationsSection } from "@/components/doctors/profile/doctor-qualifications-section"
import { DoctorReviewsSection } from "@/components/doctors/profile/doctor-reviews-section"
import type { RouteQuery } from "@/lib/route-query"
import { getCurrentProfile } from "@/services/account.service"
import {
  getChamberProposals,
  getDoctor,
  getDoctorChambers,
} from "@/services/doctor.service"

interface DoctorProfilePageProps {
  readonly params: Promise<{ slug: string }>
  readonly searchParams: Promise<RouteQuery>
}

export async function generateMetadata({ params }: DoctorProfilePageProps) {
  const doctor = await getDoctor((await params).slug)
  return { title: `${doctor.fullName} | আরোগদিশা`, description: doctor.degrees }
}

export default async function DoctorProfilePage({
  params,
  searchParams,
}: DoctorProfilePageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams])
  const record = await getDoctor(slug)
  const [chambers, proposals, session] = await Promise.all([
    getDoctorChambers(record.id),
    getChamberProposals(record.id),
    getCurrentProfile().catch(() => null),
  ])
  return (
    <>
      <DoctorProfileHeader doctor={record} />
      <DoctorQualificationsSection doctor={record} />
      <DoctorChambersSection
        chambers={chambers}
        doctorSlug={record.slug}
        doctorName={record.fullName}
        proposals={proposals}
        viewer={session?.status === "active" ? "signed-in" : "signed-out"}
      />
      <DoctorReviewsSection
        doctor={record}
        pathname={`/doctors/${encodeURIComponent(slug)}`}
        query={query}
      />
    </>
  )
}
