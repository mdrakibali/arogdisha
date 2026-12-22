import "server-only"

import { cookies, headers } from "next/headers"
import {
  ApiClientError,
  createAccountClient,
  createAdminClient,
  createDirectoryClient,
  createMediaClient,
  type ApiClientConfig,
} from "@arogdisha/api-client"

import { adminSessionOrigins } from "@/lib/api-configuration"

export async function adminClients() {
  const origins = adminSessionOrigins()
  if (!origins) {
    throw new ApiClientError({
      statusCode: 503,
      code: "SESSION_TRANSPORT_UNAVAILABLE",
      message: "এই পরিবেশে অ্যাডমিন সেশন উপলব্ধ নয়।",
    })
  }

  const [incomingCookies, incomingHeaders] = await Promise.all([
    cookies(),
    headers(),
  ])
  const credentials = incomingCookies
    .getAll()
    .filter(
      ({ name }) =>
        name === "better-auth.session_token" ||
        name === "__Secure-better-auth.session_token",
    )
  const [session] = credentials
  if (!session || credentials.length !== 1) {
    throw new ApiClientError({
      statusCode: 401,
      code: "UNAUTHORIZED",
      message: "অনুগ্রহ করে আবার লগইন করুন।",
    })
  }

  const config: ApiClientConfig = {
    baseUrl: origins.api,
    credentials: "omit",
    fetcher: async (input, init) => {
      const requestHeaders = new Headers(init?.headers)
      requestHeaders.delete("Authorization")
      requestHeaders.delete("Origin")
      requestHeaders.set(
        "Cookie",
        `${session.name}=${encodeURIComponent(session.value)}`,
      )
      if (init?.method && init.method !== "GET" && init.method !== "HEAD") {
        if (incomingHeaders.get("origin") !== origins.admin) {
          throw new ApiClientError({
            statusCode: 403,
            code: "FORBIDDEN",
            message: "এই অনুরোধের অনুমতি নেই।",
          })
        }
        requestHeaders.set("Origin", origins.admin)
      }
      try {
        const deadline = AbortSignal.timeout(20_000)
        const response = await fetch(input, {
          ...init,
          headers: requestHeaders,
          cache: "no-store",
          credentials: "omit",
          redirect: "manual",
          signal: init?.signal
            ? AbortSignal.any([init.signal, deadline])
            : deadline,
        })
        if (response.status >= 300 && response.status < 400)
          throw new Error("API redirect")
        return response
      } catch {
        throw new ApiClientError({
          statusCode: 503,
          code: "API_UNAVAILABLE",
          message: "সেবার সঙ্গে যোগাযোগ করা যায়নি। আবার চেষ্টা করুন।",
        })
      }
    },
  }
  return {
    admin: createAdminClient(config),
    account: createAccountClient(config),
    directory: createDirectoryClient(config),
    media: createMediaClient(config),
  }
}
