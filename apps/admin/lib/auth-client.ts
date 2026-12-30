import { createArogdishaAuthClient } from "@arogdisha/api-client"
import { apiUrl } from "@/lib/api-configuration"

export const adminAuthClient = createArogdishaAuthClient(apiUrl)

export async function endSession() {
  if (!apiUrl) return false
  try {
    const result = await adminAuthClient.signOut()
    return !result.error
  } catch {
    return false
  }
}
