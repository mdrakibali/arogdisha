import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { PharmacyDetailIntro } from "@/components/pharmacies/detail/pharmacy-detail-intro"
import { PharmacyInfoPanel } from "@/components/pharmacies/detail/pharmacy-info-panel"
import { getPharmacyBySlug, PHARMACY_PROFILES } from "@/mocks/pharmacy.mock"

type PharmacyDetailPageProps = {
  readonly params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return PHARMACY_PROFILES.map((item) => ({ slug: item.slug }))
}

export async function generateMetadata({
  params,
}: PharmacyDetailPageProps): Promise<Metadata> {
  const { slug } = await params
  const profile = getPharmacyBySlug(slug)

  if (!profile) {
    return { title: "ফার্মেসি পাওয়া যায়নি | আরোগদিশা" }
  }

  return {
    title: `${profile.name} | ফার্মেসির তথ্য | আরোগদিশা`,
    description: `${profile.name} — ${profile.address}। লাইসেন্স, খোলার সময় ও যোগাযোগের তথ্য।`,
  }
}

export default async function PharmacyDetailPage({
  params,
}: PharmacyDetailPageProps) {
  const { slug } = await params
  const profile = getPharmacyBySlug(slug)

  if (!profile) {
    notFound()
  }

  return (
    <>
      <PharmacyDetailIntro name={profile.name} />
      <PharmacyInfoPanel profile={profile} />
    </>
  )
}

