import Link from "next/link"

import { AmbulanceSourceSection } from "@/components/ambulances/ambulance-source-section"
import { AmbulanceDetailIntro } from "@/components/ambulances/detail/ambulance-detail-intro"
import { AmbulanceInfoPanel } from "@/components/ambulances/detail/ambulance-info-panel"
import {
  AMBULANCE_PROFILES,
  findAmbulanceBySlug,
} from "@/mocks/ambulance.mock"

interface AmbulanceDetailPageProps {
  readonly params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return AMBULANCE_PROFILES.map((profile) => ({
    slug: profile.slug,
  }))
}

export async function generateMetadata({ params }: AmbulanceDetailPageProps) {
  const { slug } = await params
  const profile = findAmbulanceBySlug(slug)

  return {
    title: profile
      ? `${profile.name} — অ্যাম্বুলেন্স | আরোগদিশা`
      : "অ্যাম্বুলেন্স সেবার তথ্য | আরোগদিশা",
    description: profile
      ? `${profile.name} — যোগাযোগ, সেবার এলাকা, গাড়ির ধরন ও প্রকাশিত ভাড়া।`
      : "অ্যাম্বুলেন্স সেবার প্রকাশিত যোগাযোগ ও তথ্য দেখুন।",
  }
}

export default async function AmbulanceDetailPage({
  params,
}: AmbulanceDetailPageProps) {
  const { slug } = await params
  const profile = findAmbulanceBySlug(slug)

  if (!profile) {
    return (
      <section className="bg-background py-12">
        <div className="container flex flex-col gap-4">
          <h1 className="text-3xl font-bold text-primary">
            অ্যাম্বুলেন্স সেবাটি পাওয়া যায়নি
          </h1>
          <Link
            href="/ambulances"
            className="inline-flex min-h-11 w-fit items-center rounded-md px-2 text-action underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            অ্যাম্বুলেন্সের তালিকায় ফিরে যান
          </Link>
        </div>
      </section>
    )
  }

  return (
    <div className="bg-background">
      <AmbulanceDetailIntro title={profile.detailTitle} />
      <AmbulanceInfoPanel profile={profile} />
      <AmbulanceSourceSection
        sourceLabel={profile.sourceLabel}
        sourceUrl={profile.sourceUrl}
      />
    </div>
  )
}

