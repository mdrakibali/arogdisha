import { cache } from "react"
import type { DirectoryListParams } from "@arogdisha/contracts"

import { getPublicData, publicDirectoryClient } from "@/lib/api-client"

export function getClinics(query: DirectoryListParams) {
  return publicDirectoryClient().getClinics(query)
}

export const getClinic = cache((slug: string) =>
  getPublicData(publicDirectoryClient().getClinicBySlug(slug)),
)

export const getClinicSections = async (id: string, page: number) => {
  const api = publicDirectoryClient()
  const [doctors, chambers, services, tests] = await Promise.all([
    api.getClinicDoctors(id, { page }),
    api.getClinicChambers(id),
    api.getClinicServices(id),
    api.getClinicTests(id),
  ])
  return {
    doctors,
    chambers: chambers.data,
    services: services.data,
    tests: tests.data,
  }
}
