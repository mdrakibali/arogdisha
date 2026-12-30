import { cache } from "react"
import { z } from "zod"
import { redirect } from "next/navigation"
import { ApiClientError } from "@arogdisha/api-client"

import { authenticatedClients } from "@/lib/api-client"

/** The layout, the page and its parts ask for it, so one page asks once. */
export const getCurrentProfile = cache(async () => {
  try {
    const { account } = await authenticatedClients()
    const result = await account.getProfile()
    return { profile: result.data, status: "active" } as const
  } catch (error) {
    if (error instanceof ApiClientError) {
      if (error.statusCode === 401) return { status: "signed-out" } as const
      if (error.statusCode === 403) return { status: "forbidden" } as const
      if (error.code === "SESSION_TRANSPORT_UNAVAILABLE")
        return { status: "unavailable" } as const
    }
    throw error
  }
})

export async function requireProfile(path: string) {
  const session = await getCurrentProfile()
  if (session.status === "signed-out")
    redirect(`/login?next=${encodeURIComponent(path)}`)
  return session
}

const sessionListSchema = z.array(
  z.object({
    id: z.string().min(1),
    createdAt: z.iso.datetime(),
    expiresAt: z.iso.datetime(),
  }),
)

export async function getAccountSessions() {
  const { auth } = await authenticatedClients()
  return auth.request("/api/auth/list-sessions", sessionListSchema)
}
