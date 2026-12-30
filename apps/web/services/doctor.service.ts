import { cache } from "react"
import type { DoctorListParams } from "@arogdisha/contracts"

import {
  getPublicData,
  publicCommunityClient,
  publicDirectoryClient,
} from "@/lib/api-client"

export function getDoctors(query: DoctorListParams) {
  return publicDirectoryClient().getDoctors(query)
}

export const getDoctor = cache((slug: string) =>
  getPublicData(publicDirectoryClient().getDoctorBySlug(slug)),
)

export const getDoctorChambers = async (id: string) =>
  (await publicDirectoryClient().getDoctorChambers(id)).data

/** Extra help on the page, so a failure here must not hide the doctor. */
export const getChamberProposals = async (doctorId: string) => {
  try {
    return (await publicCommunityClient().getChamberProposals(doctorId)).data
  } catch {
    return []
  }
}
