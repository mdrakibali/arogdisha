import { cache } from "react"
import type { DirectoryListParams } from "@arogdisha/contracts"

import { getPublicData, publicDirectoryClient } from "@/lib/api-client"

export function getPharmacies(query: DirectoryListParams) {
  return publicDirectoryClient().getPharmacies(query)
}

export const getPharmacy = cache((slug: string) =>
  getPublicData(publicDirectoryClient().getPharmacyBySlug(slug)),
)

export const getPharmacyServices = async (id: string) =>
  (await publicDirectoryClient().getPharmacyServices(id)).data
