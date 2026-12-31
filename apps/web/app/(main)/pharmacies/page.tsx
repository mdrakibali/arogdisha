import type { Metadata } from "next"
import { PharmacyDirectoryResults } from "@/components/pharmacies/pharmacy-directory-client"
import { directoryQuery, type RouteQuery } from "@/lib/route-query"
import { publicPageMetadata } from "@/lib/seo"
import { getPharmacies } from "@/services/pharmacy.service"
import { getUpazilas } from "@/services/directory-lookups.service"

export function generateMetadata(): Metadata {
  return publicPageMetadata({
    title: "ফার্মেসি খুঁজুন | আরোগদিশা",
    description:
      "ঠাকুরগাঁও জেলার কাছাকাছি ফার্মেসির ঠিকানা, লাইসেন্স ও প্রকাশিত খোলার সময়।",
    path: "/pharmacies",
  })
}

export default async function DirectoryPage({
  searchParams,
}: {
  searchParams: Promise<RouteQuery>
}) {
  const query = await searchParams
  const filters = directoryQuery(query)

  const [result, upazilas] = await Promise.all([
    getPharmacies(filters),
    getUpazilas(),
  ])
  return (
    <PharmacyDirectoryResults
      key={JSON.stringify(query)}
      items={result.data}
      meta={result.meta}
      query={query}
      upazilas={upazilas}
    />
  )
}
