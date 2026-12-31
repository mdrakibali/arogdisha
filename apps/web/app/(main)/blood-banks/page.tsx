import type { Metadata } from "next"
import { BloodBankDirectoryResults } from "@/components/blood-banks/blood-bank-directory-client"
import { directoryQuery, type RouteQuery } from "@/lib/route-query"
import { publicPageMetadata } from "@/lib/seo"
import { getBloodBanks } from "@/services/blood-bank.service"
import { getUpazilas } from "@/services/directory-lookups.service"

export function generateMetadata(): Metadata {
  return publicPageMetadata({
    title: "ব্লাড ব্যাংক খুঁজুন | আরোগদিশা",
    description:
      "ঠাকুরগাঁও জেলার রক্ত পরিসঞ্চালন কেন্দ্র ও ব্লাড ব্যাংকের ঠিকানা ও প্রকাশিত তথ্য দেখুন।",
    path: "/blood-banks",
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
    getBloodBanks(filters),
    getUpazilas(),
  ])
  return (
    <BloodBankDirectoryResults
      key={JSON.stringify(query)}
      items={result.data}
      meta={result.meta}
      query={query}
      upazilas={upazilas}
    />
  )
}
