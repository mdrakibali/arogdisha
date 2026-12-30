import { cache } from "react"
import { ApiClientError } from "@arogdisha/api-client"

import { getPublicData, publicDirectoryClient } from "@/lib/api-client"

/** Without a slug this is the primary hospital. */
export const getHospital = cache((slug?: string) =>
  getPublicData(publicDirectoryClient().getHospital(slug)),
)

/** A 404 means no hospital is published yet. */
export async function getHospitalIfPublished() {
  try {
    return (await publicDirectoryClient().getHospital()).data
  } catch (error) {
    if (error instanceof ApiClientError && error.statusCode === 404) return null
    throw error
  }
}

export const getHospitals = (params: { page?: number; limit?: number }) =>
  publicDirectoryClient().getHospitals(params)

export async function getOtherHospitals(currentSlug: string) {
  const { data } = await getHospitals({ limit: 100 })
  return data.filter((hospital) => hospital.slug !== currentSlug)
}

export const getHospitalSections = async (page: number, slug?: string) => {
  const api = publicDirectoryClient()
  const [departments, services, fees, tests, contacts, doctors] =
    await Promise.all([
      api.getHospitalDepartments(slug),
      api.getHospitalServices(slug),
      api.getHospitalFees(slug),
      api.getHospitalTests(slug),
      api.getHospitalContacts(slug),
      api.getHospitalDoctors({ page, slug }),
    ])
  return {
    departments: departments.data,
    services: services.data,
    fees: fees.data,
    tests: tests.data,
    contacts: contacts.data,
    doctors,
  }
}

/** Fees with a published amount only. */
export const getPublishedHospitalFees = async (slug: string) =>
  (await publicDirectoryClient().getHospitalFees(slug)).data.filter(
    (fee) => fee.feeBdt !== null,
  )
