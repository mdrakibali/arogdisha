import type { DoctorListParams } from "@arogdisha/contracts"

import { getPublicData, publicDirectoryClient } from "@/lib/api-client"

export function getDoctors(query: DoctorListParams) {
  return publicDirectoryClient().getDoctors(query)
}

export const getDoctor = (slug: string) =>
  getPublicData(publicDirectoryClient().getDoctorBySlug(slug))

export const getDoctorChambers = async (id: string) =>
  (await publicDirectoryClient().getDoctorChambers(id)).data
