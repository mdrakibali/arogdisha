import { ApiClientError } from "@arogdisha/api-client"
import { z } from "zod"
import { getMyContribution } from "./contribution.service"
import { notFound } from "next/navigation"

import { getAmbulance } from "./ambulance.service"
import { getBloodBank } from "./blood-bank.service"
import { getClinic } from "./clinic.service"
import { getCommunityPost } from "./community.service"
import { getDoctor } from "./doctor.service"
import { getHospital } from "./hospital.service"
import { getPharmacy } from "./pharmacy.service"
import { getTest } from "./test-price.service"

const detailLoaders = {
  doctors: getDoctor,
  clinics: getClinic,
  hospitals: getHospital,
  "blood-banks": getBloodBank,
  pharmacies: getPharmacy,
  ambulances: getAmbulance,
  "test-prices": getTest,
  community: getCommunityPost,
}

export async function checkPublicPageEntry(pathname: string) {
  const [directory, slug, extra] = pathname.split("/").filter(Boolean)
  if (!slug || extra) return
  const loader = Object.entries(detailLoaders).find(
    ([key]) => key === directory,
  )?.[1]
  if (!loader) return
  let decodedSlug: string
  try {
    decodedSlug = decodeURIComponent(slug)
  } catch {
    notFound()
  }
  await loader(decodedSlug)
}

export async function checkContributionPageEntry(pathname: string) {
  const match = /^\/account\/contributions\/([^/]+)\/?$/.exec(pathname)
  if (!match) return
  const id = z.uuid().safeParse(match[1])
  if (!id.success) notFound()
  try {
    await getMyContribution(id.data)
  } catch (error) {
    // The detail page renders its access notice for ownership or session failures.
    if (
      error instanceof ApiClientError &&
      [401, 403].includes(error.statusCode)
    )
      return
    throw error
  }
}
