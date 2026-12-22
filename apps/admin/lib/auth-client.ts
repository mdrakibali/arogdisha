import { createArogdishaAuthClient } from "@arogdisha/api-client"
import { apiUrl } from "@/lib/api-configuration"

export const adminAuthClient = createArogdishaAuthClient(apiUrl)

export async function signOutAdmin() {
  if (!apiUrl) return false
  try {
    const result = await adminAuthClient.signOut()
    if (result.error) return false
    window.location.replace("/login")
    return true
  } catch {
    return false
  }
}
