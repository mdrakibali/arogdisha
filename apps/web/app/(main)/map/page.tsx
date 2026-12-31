import type { Metadata } from "next"

import { HealthMap } from "@/components/map/health-map"
import { queryValue, type RouteQuery } from "@/lib/route-query"
import { publicPageMetadata } from "@/lib/seo"
import { getAllFacilities } from "@/services/nearby.service"

export function generateMetadata(): Metadata {
  return publicPageMetadata({
    title: "স্বাস্থ্যসেবার ম্যাপ ও যাওয়ার পথ | আরোগদিশা",
    description:
      "ঠাকুরগাঁওয়ের হাসপাতাল, ক্লিনিক ও ব্লাড ব্যাংক ম্যাপে দেখুন এবং মোড়ে মোড়ে পথ জেনে যান।",
    path: "/map",
  })
}

export default async function MapPage({
  searchParams,
}: {
  searchParams: Promise<RouteQuery>
}) {
  const [facilities, { to, type }] = await Promise.all([
    getAllFacilities(),
    searchParams,
  ])
  const slug = queryValue(to) ?? null
  return (
    <div className="mx-auto max-w-[1240px] sm:px-4 sm:py-4 md:px-6 xl:px-8">
      <HealthMap
        key={slug}
        facilities={facilities}
        initialSlug={slug}
        initialType={queryValue(type)}
      />
    </div>
  )
}
