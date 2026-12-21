import { AmbulanceDetailIntro } from "@/components/ambulances/detail/ambulance-detail-intro"
import { AmbulanceInfoPanel } from "@/components/ambulances/detail/ambulance-info-panel"
import { SourceAttributionSection } from "@/components/shared/source-attribution-section"
import { feeLabel, freshnessLabel, unavailable } from "@/lib/public-display"
import { getAmbulance, getAmbulanceFares } from "@/services/ambulance.service"

interface AmbulanceDetailPageProps {
  readonly params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: AmbulanceDetailPageProps) {
  const profile = await getAmbulance((await params).slug)
  return { title: `${profile.name} | অ্যাম্বুলেন্স | আরোগদিশা` }
}

export default async function AmbulanceDetailPage({
  params,
}: AmbulanceDetailPageProps) {
  const record = await getAmbulance((await params).slug)
  const fares = await getAmbulanceFares(record.id)
  return (
    <>
      <AmbulanceDetailIntro title={record.name} />
      <AmbulanceInfoPanel profile={record} />
      {fares.length ? (
        <section className="container space-y-3 py-9">
          <h2 className="text-2xl font-bold text-primary">প্রকাশিত ভাড়ার তথ্য</h2>
          <ul>
            {fares.map((fare) => (
              <li key={fare.ambulanceId}>
                {[
                  feeLabel(fare.publishedFareBdt),
                  fare.fareNote,
                  fare.sourceName,
                  freshnessLabel(fare.lastVerifiedAt, fare.isStale),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <SourceAttributionSection
        headingId="ambulance-source"
        sourceLabel={record.sourceName ?? unavailable}
        freshnessNote={freshnessLabel(record.lastVerifiedAt, record.isStale)}
      />
    </>
  )
}
