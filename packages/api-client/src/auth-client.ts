import { createAuthClient } from "better-auth/react"

export function createArogdishaAuthClient(baseUrl: string) {
  return createAuthClient({
    baseURL: baseUrl.replace(/\/$/, ""),
    fetchOptions: {
      credentials: "include",
    },
  })
}

export function getSafeRedirectPath(
  target: string | null | undefined,
  fallback = "/",
): string {
  if (!target) {
    return fallback
  }
  const trimmed = target.trim()
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    /[\\\r\n\t]/.test(trimmed)
  ) {
    return fallback
  }
  return trimmed
}
