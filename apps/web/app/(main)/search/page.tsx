import { GlobalSearchClient } from "@/components/search/global-search-client"
import { GLOBAL_SEARCH_ITEMS } from "@/mocks/search.mock"

export const metadata = {
  title: "স্বাস্থ্যসেবা অনুসন্ধান | আরোগদিশা",
  description:
    "হাসপাতাল, ডাক্তার, ডায়াগনস্টিক, পরীক্ষা, ফার্মেসি ও ব্লাড ব্যাংক এক জায়গায় খুঁজুন।",
} as const

interface SearchPageProps {
  readonly searchParams?: Promise<{ q?: string; area?: string }>
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const resolved = searchParams ? await searchParams : undefined

  return (
    <GlobalSearchClient
      items={GLOBAL_SEARCH_ITEMS}
      initialQuery={resolved?.q}
      initialArea={resolved?.area}
    />
  )
}

