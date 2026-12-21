import { ApiClientError } from "@arogdisha/api-client"

import { getPublicData, publicDirectoryClient } from "@/lib/api-client"

export const getHospital = () =>
  getPublicData(publicDirectoryClient().getHospital())

/** The hospital is a singleton: a 404 means it is not published yet. */
export async function getHospitalIfPublished() {
  try {
    return (await publicDirectoryClient().getHospital()).data
  } catch (error) {
    if (error instanceof ApiClientError && error.statusCode === 404) return null
    throw error
  }
}

export const getHospitalSections = async (page: number) => {
  const api = publicDirectoryClient()
  const [departments, services, fees, contacts, doctors] = await Promise.all([
    api.getHospitalDepartments(),
    api.getHospitalServices(),
    api.getHospitalFees(),
    api.getHospitalContacts(),
    api.getHospitalDoctors({ page }),
  ])
  return {
    departments: departments.data,
    services: services.data,
    fees: fees.data,
    contacts: contacts.data,
    doctors,
  }
}
