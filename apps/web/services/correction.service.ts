import { ApiClientError } from "@arogdisha/api-client"
import type { ContributionSubmission } from "@arogdisha/contracts"
import { storedMapsUrl } from "@arogdisha/utils"

import { getPublicData, publicDirectoryClient } from "@/lib/api-client"
import { getAmbulance } from "@/services/ambulance.service"
import {
  getBloodBank,
  getBloodBankSections,
} from "@/services/blood-bank.service"
import { getClinic } from "@/services/clinic.service"
import { getDoctor, getDoctorChambers } from "@/services/doctor.service"
import { getEmergencyContacts } from "@/services/emergency.service"
import { getHospital, getHospitalSections } from "@/services/hospital.service"
import { getPharmacy } from "@/services/pharmacy.service"

/** A test price belongs to a clinic or to a government hospital. */
async function getFacilityTests(slug: string) {
  const api = publicDirectoryClient()
  try {
    const { data: clinic } = await api.getClinicBySlug(slug)
    return (await api.getClinicTests(clinic.id)).data
  } catch (error) {
    if (!(error instanceof ApiClientError) || error.statusCode !== 404)
      throw error
    return getPublicData(api.getHospitalTests(slug))
  }
}

/** The form shows the stored point, even when the older link has none. */
const locationValues = (
  location: (Parameters<typeof storedMapsUrl>[0] & { address: string }) | null,
) =>
  location && {
    address: location.address,
    googleMapsUrl: storedMapsUrl(location),
  }

type TargetType = NonNullable<ContributionSubmission["targetEntityType"]>

export async function getCorrectionTarget(
  type: string | undefined,
  slug: string | undefined,
  item: string | undefined,
): Promise<{
  type: TargetType
  id: string
  name: string
  values: Record<string, unknown>
} | null> {
  if (type === "hospital") {
    const hospital = await getHospital(slug)
    return {
      type,
      id: hospital.id,
      name: hospital.name,
      values: { ...hospital, ...locationValues(hospital.location) },
    }
  }
  if (type === "hospital_fee" && item) {
    const { fees } = await getHospitalSections(1, slug)
    const fee = fees.find((record) => record.id === item)
    return fee ? { type, id: fee.id, name: fee.serviceName, values: fee } : null
  }
  if (type === "emergency_contact" && item) {
    const contact = (await getEmergencyContacts()).find(
      (record) => record.id === item,
    )
    return contact
      ? { type, id: contact.id, name: contact.title, values: contact }
      : null
  }
  if (!slug) return null
  switch (type) {
    case "doctor": {
      const record = await getDoctor(slug)
      return { type, id: record.id, name: record.fullName, values: record }
    }
    case "doctor_chamber": {
      const doctor = await getDoctor(slug)
      const chamber = (await getDoctorChambers(doctor.id)).find(
        (record) => record.id === item,
      )
      return chamber
        ? { type, id: chamber.id, name: chamber.chamberName, values: chamber }
        : null
    }
    case "clinic": {
      const record = await getClinic(slug)
      return {
        type: "clinic_diagnostic",
        id: record.id,
        name: record.name,
        values: { ...record, ...locationValues(record.location) },
      }
    }
    case "test_price": {
      const tests = await getFacilityTests(slug)
      const price = tests.find((record) => record.id === item)
      return price
        ? { type, id: price.id, name: price.testName, values: price }
        : null
    }
    case "blood-bank": {
      const record = await getBloodBank(slug)
      return {
        type: "blood_bank",
        id: record.id,
        name: record.name,
        values: { ...record, ...locationValues(record.location) },
      }
    }
    case "blood_bank_service": {
      const bank = await getBloodBank(slug)
      const { fees } = await getBloodBankSections(bank.id)
      const fee = fees.find((record) => record.id === item)
      return fee
        ? { type, id: fee.id, name: fee.serviceName, values: fee }
        : null
    }
    case "pharmacy": {
      const record = await getPharmacy(slug)
      return {
        type,
        id: record.id,
        name: record.name,
        values: { ...record, ...locationValues(record.location) },
      }
    }
    case "ambulance": {
      const record = await getAmbulance(slug)
      return { type, id: record.id, name: record.name, values: record }
    }
    default:
      return null
  }
}

export async function getCorrectionChildOptions(type: string, slug?: string) {
  switch (type) {
    case "hospital_fee": {
      const { fees } = await getHospitalSections(1, slug)
      return fees.map(({ id, serviceName }) => ({ id, label: serviceName }))
    }
    case "emergency_contact":
      return (await getEmergencyContacts()).map(({ id, title }) => ({
        id,
        label: title,
      }))
    case "doctor_chamber": {
      if (!slug) return []
      const doctor = await getDoctor(slug)
      return (await getDoctorChambers(doctor.id)).map(
        ({ id, chamberName }) => ({ id, label: chamberName }),
      )
    }
    case "test_price": {
      if (!slug) return []
      const tests = await getFacilityTests(slug)
      return tests.map(({ id, testName }) => ({ id, label: testName }))
    }
    case "blood_bank_service": {
      if (!slug) return []
      const bank = await getBloodBank(slug)
      const { fees } = await getBloodBankSections(bank.id)
      return fees.map(({ id, serviceName }) => ({ id, label: serviceName }))
    }
    default:
      return []
  }
}
