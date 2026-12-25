import type { Metadata } from "next"

import { HealthMap } from "@/components/map/health-map"
import { queryValue, type RouteQuery } from "@/lib/route-query"
import { getAllFacilities } from "@/services/nearby.service"

export const metadata: Metadata = {
  title: "স্বাস্থ্যসেবার মানচিত্র ও যাওয়ার পথ | আরোগদিশা",
  description:
    "ঠাকুরগাঁওয়ের হাসপাতাল, ক্লিনিক ও ব্লাড ব্যাংক মানচিত্রে দেখুন এবং মোড়ে মোড়ে পথ জেনে যান।",
}

export default async function MapPage({
  searchParams,
}: {
  searchParams: Promise<RouteQuery>
}) {
  const [facilities, { to }] = await Promise.all([
    getAllFacilities(),
    searchParams,
  ])
  const slug = queryValue(to) ?? null
  return (
    <div className="container space-y-3 py-4 sm:py-6">
      <h1 className="text-2xl font-bold text-primary sm:text-3xl">
        মানচিত্র ও যাওয়ার পথ
      </h1>
      <HealthMap key={slug} facilities={facilities} initialSlug={slug} />
    </div>
  )
}
