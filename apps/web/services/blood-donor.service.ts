import { redirect } from "next/navigation"
import type { BloodDonorQuery } from "@arogdisha/contracts"
import { ApiClientError } from "@arogdisha/api-client"

import { authenticatedClients, publicSocialClient } from "@/lib/api-client"

export const getBloodDonors = (query: Partial<BloodDonorQuery>) =>
  publicSocialClient().listDonors(query)

/** Null for someone who has not joined. Errors go to the page's error view. */
export async function requireMyDonorProfile() {
  try {
    const { social } = await authenticatedClients()
    return (await social.getMyDonorProfile()).data
  } catch (error) {
    if (error instanceof ApiClientError && error.statusCode === 401)
      redirect("/login?next=/blood-donation/join")
    throw error
  }
}

/** For pages that only fill in what is known and also work without it. */
export async function findMyDonorProfile() {
  try {
    const { social } = await authenticatedClients()
    return (await social.getMyDonorProfile()).data
  } catch (error) {
    if (error instanceof ApiClientError) return null
    throw error
  }
}
