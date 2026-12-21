import { publicDirectoryClient } from "@/lib/api-client"

export const getEmergencyContacts = async () =>
  (await publicDirectoryClient().getEmergencyContacts()).data
