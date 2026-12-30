import { cache } from "react"
import type { AmbulanceListParams } from "@arogdisha/contracts"

import { getPublicData, publicDirectoryClient } from "@/lib/api-client"

export function getAmbulances(query: AmbulanceListParams) {
  return publicDirectoryClient().getAmbulances(query)
}

export const getAmbulance = cache((slug: string) =>
  getPublicData(publicDirectoryClient().getAmbulanceBySlug(slug)),
)

export const getAmbulanceFares = async (id: string) =>
  (await publicDirectoryClient().getAmbulanceFares(id)).data
