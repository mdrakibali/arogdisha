import { HospitalProfile } from "@/components/hospitals/hospital-profile"
import { OtherHospitalsSection } from "@/components/hospitals/other-hospitals-section"
import { JsonLd } from "@/components/shared/json-ld"
import { absoluteUrl, breadcrumbJsonLd, publicPageMetadata } from "@/lib/seo"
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
  return publicPageMetadata({
    title: `${hospital.name} | আরোগদিশা`,
    description:
      hospital.overview ??
      `${hospital.name} (${hospital.upazilaName}) — ঠিকানা, জরুরি যোগাযোগ ও প্রকাশিত সেবা তথ্য।`,
    path: `/hospitals/${encodeURIComponent(slug)}`,
  })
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

  const pageUrl = absoluteUrl(`/hospitals/${encodeURIComponent(slug)}`)
  const breadcrumb = breadcrumbJsonLd([
    { name: "হোম", path: "/" },
    { name: "হাসপাতাল", path: "/hospitals" },
    { name: hospital.name, path: `/hospitals/${encodeURIComponent(slug)}` },
  ])
  return (
    <>
      {pageUrl ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Hospital",
            name: hospital.name,
            url: pageUrl,
            ...(hospital.overview ? { description: hospital.overview } : {}),
            ...(hospital.phonePrimary
              ? { telephone: hospital.phonePrimary }
              : {}),
            address: {
              "@type": "PostalAddress",
              addressLocality: hospital.upazilaName,
              addressRegion: "Thakurgaon",
              addressCountry: "BD",
            },
          }}
        />
      ) : null}
      {breadcrumb ? <JsonLd data={breadcrumb} /> : null}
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
