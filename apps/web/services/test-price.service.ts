import { cache } from "react"
import type { TestListParams, TestPricesParams } from "@arogdisha/contracts"

import { getPublicData, publicDirectoryClient } from "@/lib/api-client"

export function getTests(query: TestListParams) {
  return publicDirectoryClient().getTests(query)
}

export const getTest = cache((slug: string) =>
  getPublicData(publicDirectoryClient().getTestBySlug(slug)),
)

export function getTestPrices(id: string, query: TestPricesParams) {
  return publicDirectoryClient().getTestPrices(id, query)
}
