import { cache } from "react"
import type { DirectoryListParams } from "@arogdisha/contracts"

import { getPublicData, publicDirectoryClient } from "@/lib/api-client"

export function getBloodBanks(query: DirectoryListParams) {
  return publicDirectoryClient().getBloodBanks(query)
}

export const getBloodBank = cache((slug: string) =>
  getPublicData(publicDirectoryClient().getBloodBankBySlug(slug)),
)

export const getBloodBankSections = async (id: string) => {
  const api = publicDirectoryClient()
  const [services, fees] = await Promise.all([
    api.getBloodBankServices(id),
    api.getBloodBankFees(id),
  ])
  return { services: services.data, fees: fees.data }
}
