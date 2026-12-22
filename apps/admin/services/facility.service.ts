import "server-only"

import { ApiClientError } from "@arogdisha/api-client"
import { notFound } from "next/navigation"
import { z } from "zod"

import { getAdminData } from "@/services/session.service"
import type { AdminFacilityDetail } from "@arogdisha/contracts"

export async function getFacilityRecord(
  id: string,
  kind: AdminFacilityDetail["facilityType"],
  next: string,
) {
  if (!z.uuid().safeParse(id).success) notFound()
  return getAdminData(async (api) => {
    const { data } = await api.getFacility(id)
    if (data.facilityType !== kind) notFound()
    const [history, bloodBank] = await Promise.all([
      api.getVerificationHistory("facility", id),
      kind === "blood_bank" ? api.listBloodBankServices(id) : undefined,
    ])
    return { record: data, history: history.data, bloodBank: bloodBank?.data }
  }, next)
}

export function getTransportRecord(id: string) {
  if (!z.uuid().safeParse(id).success) notFound()
  return getAdminData(async (api) => {
    try {
      const { data } = await api.getFacility(id)
      if (data.facilityType !== "pharmacy") notFound()
      const { data: history } = await api.getVerificationHistory("facility", id)
      return { record: data, history }
    } catch (error) {
      if (!(error instanceof ApiClientError) || error.statusCode !== 404)
        throw error
      const { data } = await api.getAmbulance(id)
      const { data: history } = await api.getVerificationHistory(
        "ambulance",
        id,
      )
      return { record: data, history }
    }
  }, `/pharmacies-ambulances/${id}`)
}
