import type { Metadata } from "next"
import { publicMediaUrl } from "@/lib/api-configuration"
import { JsonLd } from "@/components/shared/json-ld"
import { breadcrumbJsonLd, publicPageMetadata } from "@/lib/seo"
import { BloodBankDetailHero } from "@/components/blood-banks/detail/blood-bank-detail-hero"
import { BloodBankDetailIntro } from "@/components/blood-banks/detail/blood-bank-detail-intro"
import { BloodBankInfoPanel } from "@/components/blood-banks/detail/blood-bank-info-panel"
import { BloodBankServicesSection } from "@/components/blood-banks/detail/blood-bank-services-section"
import { EntityReviews } from "@/components/shared/entity-reviews"
import { SourceAttributionSection } from "@/components/shared/source-attribution-section"
import {
  externalHttpUrl,
  freshnessLabel,
  unavailable,
} from "@/lib/public-display"
import type { RouteQuery } from "@/lib/route-query"
import {
  getBloodBank,
  getBloodBankSections,
} from "@/services/blood-bank.service"

interface BloodBankDetailPageProps {
  readonly params: Promise<{ slug: string }>
  readonly searchParams: Promise<RouteQuery>
}

export async function generateMetadata({
  params,
}: BloodBankDetailPageProps): Promise<Metadata> {
  const { slug } = await params
  const profile = await getBloodBank(slug)
  return publicPageMetadata({
    title: `${profile.name} | আরোগদিশা`,
    description:
      profile.overview ??
      `${profile.name} (${profile.upazilaName}) — রক্ত পরিসঞ্চালন সেবা, ফি ও যোগাযোগের তথ্য।`,
    path: `/blood-banks/${encodeURIComponent(slug)}`,
  })
}

export default async function BloodBankDetailPage({
  params,
  searchParams,
}: BloodBankDetailPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams])
  const record = await getBloodBank(slug)
  const { services, fees } = await getBloodBankSections(record.id)
  const breadcrumb = breadcrumbJsonLd([
    { name: "হোম", path: "/" },
    { name: "ব্লাড ব্যাংক", path: "/blood-banks" },
    { name: record.name, path: `/blood-banks/${encodeURIComponent(slug)}` },
  ])
  return (
    <>
      {breadcrumb ? <JsonLd data={breadcrumb} /> : null}
      <BloodBankDetailIntro name={record.name} />
      <BloodBankDetailHero
        photo={publicMediaUrl(record.imageUrl)}
        name={record.name}
      />
      <BloodBankInfoPanel profile={record} />
      <BloodBankServicesSection slug={slug} fees={fees} services={services} />
      <EntityReviews
        type="blood_bank"
        id={record.id}
        pathname={`/blood-banks/${encodeURIComponent(slug)}`}
        query={query}
      />
      <SourceAttributionSection
        headingId="blood-bank-source"
        sourceLabel={record.sourceName ?? unavailable}
        sourceUrl={externalHttpUrl(record.sourceUrl)}
        freshnessNote={freshnessLabel(record.lastVerifiedAt, record.isStale)}
      />
    </>
  )
}
