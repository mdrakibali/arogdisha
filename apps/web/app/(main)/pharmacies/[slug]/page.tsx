import type { Metadata } from "next"
import { PharmacyDetailIntro } from "@/components/pharmacies/detail/pharmacy-detail-intro"
import { PharmacyInfoPanel } from "@/components/pharmacies/detail/pharmacy-info-panel"
import { JsonLd } from "@/components/shared/json-ld"
import { unavailable } from "@/lib/public-display"
import { breadcrumbJsonLd, publicPageMetadata } from "@/lib/seo"
import { getPharmacy, getPharmacyServices } from "@/services/pharmacy.service"

interface PharmacyDetailPageProps {
  readonly params: Promise<{ slug: string }>
}

export async function generateMetadata({
  params,
}: PharmacyDetailPageProps): Promise<Metadata> {
  const { slug } = await params
  const profile = await getPharmacy(slug)
  return publicPageMetadata({
    title: `${profile.name} | ফার্মেসির তথ্য | আরোগদিশা`,
    description: `${profile.name} (${profile.upazilaName}) — ঠিকানা, খোলার সময় ও প্রকাশিত সেবা।`,
    path: `/pharmacies/${encodeURIComponent(slug)}`,
  })
}

export default async function PharmacyDetailPage({
  params,
}: PharmacyDetailPageProps) {
  const { slug } = await params
  const record = await getPharmacy(slug)
  const services = await getPharmacyServices(record.id)
  const breadcrumb = breadcrumbJsonLd([
    { name: "হোম", path: "/" },
    { name: "ফার্মেসি", path: "/pharmacies" },
    { name: record.name, path: `/pharmacies/${encodeURIComponent(slug)}` },
  ])
  return (
    <>
      {breadcrumb ? <JsonLd data={breadcrumb} /> : null}
      <PharmacyDetailIntro name={record.name} />
      <PharmacyInfoPanel profile={record} />
      <section className="container space-y-2 py-9">
        <h2 className="text-2xl font-bold text-primary">প্রকাশিত সেবা</h2>
        {services.length ? (
          <ul>
            {services.map((item) => (
              <li key={item.id}>{item.label}</li>
            ))}
          </ul>
        ) : (
          <p>{unavailable}</p>
        )}
      </section>
    </>
  )
}
