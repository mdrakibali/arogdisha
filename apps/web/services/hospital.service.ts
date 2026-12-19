import { getPublicData, publicDirectoryClient } from "@/lib/api-client"

export const getHospital = () =>
  getPublicData(publicDirectoryClient().getHospital())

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
