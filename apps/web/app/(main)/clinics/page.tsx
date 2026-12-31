import type { Metadata } from "next"
import { ClinicDirectoryCard } from "@/components/clinics/clinic-directory-card"
import { ClinicDirectoryResults } from "@/components/clinics/clinic-directory-client"
import { directoryQuery, type RouteQuery } from "@/lib/route-query"
import { publicPageMetadata } from "@/lib/seo"
import { getClinics } from "@/services/clinic.service"
import { getUpazilas } from "@/services/directory-lookups.service"

export function generateMetadata(): Metadata {
  return publicPageMetadata({
    title: "ক্লিনিক ও ডায়াগনস্টিক খুঁজুন | আরোগদিশা",
    description:
      "ঠাকুরগাঁও জেলার ক্লিনিক ও ডায়াগনস্টিক সেন্টারের সেবা ও প্রকাশিত তথ্য দেখুন।",
    path: "/clinics",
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
    getClinics(filters),
    getUpazilas(),
  ])
  return (
    <ClinicDirectoryResults
      key={JSON.stringify(query)}
      empty={result.data.length === 0}
      meta={result.meta}
      query={query}
      upazilas={upazilas}
    >
      {result.data.map((clinic) => (
        <ClinicDirectoryCard key={clinic.id} clinic={clinic} />
      ))}
    </ClinicDirectoryResults>
  )
}
