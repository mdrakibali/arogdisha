import { PharmacyDetailIntro } from "@/components/pharmacies/detail/pharmacy-detail-intro"
import { PharmacyInfoPanel } from "@/components/pharmacies/detail/pharmacy-info-panel"
import { unavailable } from "@/lib/public-display"
import { getPharmacy, getPharmacyServices } from "@/services/pharmacy.service"

interface PharmacyDetailPageProps {
  readonly params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PharmacyDetailPageProps) {
  const profile = await getPharmacy((await params).slug)
  return { title: `${profile.name} | ফার্মেসির তথ্য | আরোগদিশা` }
}

export default async function PharmacyDetailPage({
  params,
}: PharmacyDetailPageProps) {
  const record = await getPharmacy((await params).slug)
  const services = await getPharmacyServices(record.id)
  return (
    <>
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
