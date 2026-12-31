import { GlobalSearchClient } from "@/components/search/global-search-client"
import { SEARCH_CATEGORIES } from "@/constants/search.constant"
import { getUpazilas } from "@/services/directory-lookups.service"
import { searchDirectory } from "@/services/search.service"
import { NOINDEX_ROBOTS } from "@/lib/seo"

export const metadata = {
  title: "স্বাস্থ্যসেবা সার্চ | আরোগদিশা",
  description: "স্বাস্থ্যসেবার প্রকাশিত তথ্য এক জায়গায় খুঁজুন।",
  robots: NOINDEX_ROBOTS,
} as const

interface SearchPageProps {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q, area, type } = await searchParams
  const query = typeof q === "string" ? q.trim().slice(0, 100) : ""
  const category =
    SEARCH_CATEGORIES.find((item) => item.id === type)?.id ?? "all"
  const upazilas = await getUpazilas()
  const selectedArea =
    upazilas.find((item) => item.slug === area)?.slug ?? "all"
  const results = await searchDirectory(
    query,
    category === "all" ? undefined : category,
    selectedArea === "all" ? undefined : selectedArea,
  )

  return (
    <GlobalSearchClient
      key={JSON.stringify([query, category, selectedArea])}
      items={results}
      initialQuery={query}
      initialArea={selectedArea}
      activeCategory={category}
      upazilas={upazilas}
    />
  )
}
