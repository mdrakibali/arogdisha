import { DoctorChambersSection } from "@/components/doctors/profile/doctor-chambers-section"
import { DoctorProfileHeader } from "@/components/doctors/profile/doctor-profile-header"
import { DoctorQualificationsSection } from "@/components/doctors/profile/doctor-qualifications-section"
import { DoctorReviewsSection } from "@/components/doctors/profile/doctor-reviews-section"
import { JsonLd } from "@/components/shared/json-ld"
import { absoluteUrl, publicPageMetadata } from "@/lib/seo"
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
  const { slug } = await params
  const doctor = await getDoctor(slug)
  const description = doctor.degrees
    ? `${doctor.fullName} — ${doctor.degrees}। ঠাকুরগাঁওয়ে চেম্বারের সময়সূচি ও যোগাযোগের তথ্য।`
    : `${doctor.fullName} — ঠাকুরগাঁওয়ে চেম্বারের সময়সূচি ও যোগাযোগের তথ্য।`
  return publicPageMetadata({
    title: `${doctor.fullName} | আরোগদিশা`,
    description,
    path: `/doctors/${encodeURIComponent(slug)}`,
  })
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
  const pageUrl = absoluteUrl(`/doctors/${encodeURIComponent(slug)}`)
  const homeUrl = absoluteUrl("/")
  const listUrl = absoluteUrl("/doctors")
  return (
    <>
      {pageUrl ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Physician",
                name: record.fullName,
                url: pageUrl,
                ...(record.degrees ? { description: record.degrees } : {}),
                ...(record.specialties?.length
                  ? {
                      medicalSpecialty: record.specialties.map((s) => s.name),
                    }
                  : {}),
                address: {
                  "@type": "PostalAddress",
                  addressLocality: "Thakurgaon",
                  addressCountry: "BD",
                },
              },
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  ...(homeUrl
                    ? [
                        {
                          "@type": "ListItem",
                          position: 1,
                          name: "হোম",
                          item: homeUrl,
                        },
                      ]
                    : []),
                  ...(listUrl
                    ? [
                        {
                          "@type": "ListItem",
                          position: 2,
                          name: "ডাক্তার",
                          item: listUrl,
                        },
                      ]
                    : []),
                  {
                    "@type": "ListItem",
                    position: 3,
                    name: record.fullName,
                    item: pageUrl,
                  },
                ],
              },
            ],
          }}
        />
      ) : null}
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
