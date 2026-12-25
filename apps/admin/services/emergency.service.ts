import "server-only"

import { notFound } from "next/navigation"

import { getAdminData } from "@/services/session.service"

export function getEmergencyContacts(next = "/emergency") {
  return getAdminData((api) => api.listEmergencyContacts(), next)
}

export async function getEmergencyContact(id: string) {
  const { data } = await getEmergencyContacts(
    `/emergency/${encodeURIComponent(id)}`,
  )
  return data.find((contact) => contact.id === id) ?? notFound()
}
