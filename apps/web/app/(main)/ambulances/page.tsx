import type { Metadata } from "next"
import { AmbulanceDirectoryResults } from "@/components/ambulances/ambulance-directory-client"
import { directoryQuery, queryValue, type RouteQuery } from "@/lib/route-query"
import { publicPageMetadata } from "@/lib/seo"
import { getAmbulances } from "@/services/ambulance.service"
import { getUpazilas } from "@/services/directory-lookups.service"

export function generateMetadata(): Metadata {
  return publicPageMetadata({
    title: "অ্যাম্বুলেন্স খুঁজুন | আরোগদিশা",
    description:
      "ঠাকুরগাঁও জেলার অ্যাম্বুলেন্স সেবার যোগাযোগ, এলাকা ও প্রকাশিত তথ্য দেখুন।",
    path: "/ambulances",
  })
}

export default async function DirectoryPage({
  searchParams,
}: {
  searchParams: Promise<RouteQuery>
}) {
  const query = await searchParams
  const filters = directoryQuery(query)

  const vehicleType = queryValue(query.vehicleType)?.slice(0, 60) || undefined
  const coverageArea =
    queryValue(query.coverageArea)?.slice(0, 120) || undefined
  const orderValue = queryValue(query.order)
  const order =
    orderValue === "desc" || orderValue === "asc" ? orderValue : undefined
  const sortValue = queryValue(query.sort)
  const sort =
    sortValue === "fare" || sortValue === "verified" || sortValue === "name"
      ? sortValue
      : undefined
  const [result, upazilas] = await Promise.all([
    getAmbulances({ ...filters, vehicleType, coverageArea, sort, order }),
    getUpazilas(),
  ])
  return (
    <AmbulanceDirectoryResults
      key={JSON.stringify(query)}
      items={result.data}
      meta={result.meta}
      query={query}
      upazilas={upazilas}
    />
  )
}
