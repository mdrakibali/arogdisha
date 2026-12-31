import { ClinicContactSection } from "@/components/clinics/profile/clinic-contact-section"
import { ClinicProfileHeader } from "@/components/clinics/profile/clinic-profile-header"
import { ClinicTestPricesSection } from "@/components/clinics/profile/clinic-test-prices-section"
import { ClinicDoctorsSection } from "@/components/clinics/profile/clinic-doctors-section"
import { ClinicReviewsSection } from "@/components/clinics/profile/clinic-reviews-section"
import { ClinicSourceSection } from "@/components/clinics/profile/clinic-source-section"
import { JsonLd } from "@/components/shared/json-ld"
import { absoluteUrl, breadcrumbJsonLd, publicPageMetadata } from "@/lib/seo"
import { parsePage, type RouteQuery } from "@/lib/route-query"
import { getClinic, getClinicSections } from "@/services/clinic.service"

interface ClinicDetailPageProps {
  readonly params: Promise<{ slug: string }>
  readonly searchParams: Promise<RouteQuery>
}

export async function generateMetadata({ params }: ClinicDetailPageProps) {
  const { slug } = await params
  const clinic = await getClinic(slug)
  return publicPageMetadata({
    title: `${clinic.name} | আরোগদিশা`,
    description:
      clinic.overview ??
      `${clinic.name} (${clinic.upazilaName}) — ডাক্তার, ডায়াগনস্টিক সেবা ও যোগাযোগের তথ্য।`,
    path: `/clinics/${encodeURIComponent(slug)}`,
  })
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
  const pageUrl = absoluteUrl(pathname)
  const breadcrumb = breadcrumbJsonLd([
    { name: "হোম", path: "/" },
    { name: "ক্লিনিক ও ডায়াগনস্টিক", path: "/clinics" },
    { name: clinic.name, path: pathname },
  ])
  return (
    <>
      {pageUrl ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "MedicalClinic",
            name: clinic.name,
            url: pageUrl,
            ...(clinic.overview ? { description: clinic.overview } : {}),
            ...(clinic.phonePrimary ? { telephone: clinic.phonePrimary } : {}),
            address: {
              "@type": "PostalAddress",
              addressLocality: clinic.upazilaName,
              addressRegion: "Thakurgaon",
              addressCountry: "BD",
            },
          }}
        />
      ) : null}
      {breadcrumb ? <JsonLd data={breadcrumb} /> : null}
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
