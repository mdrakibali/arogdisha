import type { Metadata } from "next"
import { AmbulanceDetailIntro } from "@/components/ambulances/detail/ambulance-detail-intro"
import { AmbulanceInfoPanel } from "@/components/ambulances/detail/ambulance-info-panel"
import { JsonLd } from "@/components/shared/json-ld"
import { SourceAttributionSection } from "@/components/shared/source-attribution-section"
import { feeLabel, freshnessLabel, unavailable } from "@/lib/public-display"
import { breadcrumbJsonLd, publicPageMetadata } from "@/lib/seo"
import { getAmbulance, getAmbulanceFares } from "@/services/ambulance.service"

interface AmbulanceDetailPageProps {
  readonly params: Promise<{ slug: string }>
}

export async function generateMetadata({
  params,
}: AmbulanceDetailPageProps): Promise<Metadata> {
  const { slug } = await params
  const profile = await getAmbulance(slug)
  return publicPageMetadata({
    title: `${profile.name} | অ্যাম্বুলেন্স | আরোগদিশা`,
    description: `${profile.name} — ঠাকুরগাঁওয়ে অ্যাম্বুলেন্স সেবার এলাকা, যোগাযোগ ও প্রকাশিত ভাড়ার তথ্য।`,
    path: `/ambulances/${encodeURIComponent(slug)}`,
  })
}

export default async function AmbulanceDetailPage({
  params,
}: AmbulanceDetailPageProps) {
  const { slug } = await params
  const record = await getAmbulance(slug)
  const fares = await getAmbulanceFares(record.id)
  const breadcrumb = breadcrumbJsonLd([
    { name: "হোম", path: "/" },
    { name: "অ্যাম্বুলেন্স", path: "/ambulances" },
    { name: record.name, path: `/ambulances/${encodeURIComponent(slug)}` },
  ])
  return (
    <>
      {breadcrumb ? <JsonLd data={breadcrumb} /> : null}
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
