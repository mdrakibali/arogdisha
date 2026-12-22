import type { SearchResultItem } from "@arogdisha/contracts"

import { publicDirectoryClient } from "@/lib/api-client"

export const searchDirectory = async (
  q: string,
  type?: SearchResultItem["entityType"],
  upazila?: string,
) => {
  if (!q) return []
  return (await publicDirectoryClient().search({ q, type, upazila })).data
}
