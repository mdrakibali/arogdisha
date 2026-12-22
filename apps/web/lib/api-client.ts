import "server-only"

import { cookies, headers } from "next/headers"
import { notFound } from "next/navigation"
import {
  ApiClientError,
  createAccountClient,
  createApiClient,
  createCommunityClient,
  createDirectoryClient,
  createMediaClient,
  type ApiClientConfig,
} from "@arogdisha/api-client"
import { ZodError } from "zod"

import { parseApiOrigin, sessionCookieHeader } from "./api-configuration"

function apiOrigin() {
  return parseApiOrigin(
    process.env.NEXT_PUBLIC_API_URL ??
      (process.env.NODE_ENV !== "production" ? "http://127.0.0.1:8787" : ""),
  )
}

function requestConfig(
  origin: URL,
  session?: { cookie: string; webOrigin: string; requestOrigin: string | null },
  publicCache?: { revalidate: number; tags: string[] },
): ApiClientConfig {
  return {
    baseUrl: origin.origin,
    credentials: "omit",
    fetcher: async (input, init) => {
      const requestHeaders = new Headers(init?.headers)
      requestHeaders.delete("Authorization")
      requestHeaders.delete("Cookie")
      requestHeaders.delete("Origin")
      if (session) {
        requestHeaders.set("Cookie", session.cookie)
        if (init?.method !== "GET") {
          if (session.requestOrigin !== session.webOrigin) {
            throw new ApiClientError({
              statusCode: 403,
              code: "FORBIDDEN",
              message: "এই অনুরোধের অনুমতি নেই।",
            })
          }
          requestHeaders.set("Origin", session.requestOrigin)
        }
      }

      const deadline = AbortSignal.timeout(
        process.env.NODE_ENV === "production" ? 8_000 : 20_000,
      )
      const signal = init?.signal
        ? AbortSignal.any([deadline, init.signal])
        : deadline
      let response: Response
      try {
        const next =
          !session && init?.method === "GET" ? publicCache : undefined
        const options = {
          ...init,
          headers: requestHeaders,
          credentials: "omit",
          redirect: "manual",
          cache: next ? undefined : "no-store",
          next,
          signal,
        } satisfies RequestInit & { next?: typeof next }
        response = await fetch(input, options)
        if (response.status >= 300 && response.status < 400) {
          throw new Error("Unexpected API redirect")
        }
      } catch (error) {
        if (init?.signal?.aborted) throw error
        throw new ApiClientError({
          statusCode: deadline.aborted ? 504 : 503,
          code: deadline.aborted ? "API_TIMEOUT" : "API_UNAVAILABLE",
          message: "সেবার সঙ্গে যোগাযোগ করা যায়নি। আবার চেষ্টা করুন।",
        })
      }
      if (response.status === 429) {
        throw Object.assign(
          new ApiClientError({
            statusCode: 429,
            code: "TOO_MANY_REQUESTS",
            message: "অনুরোধের সীমা অতিক্রম হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।",
          }),
          { digest: "WEB_API_RATE_LIMIT" },
        )
      }
      return response
    },
  }
}

export function publicDirectoryClient(
  cache?: Parameters<typeof requestConfig>[2],
) {
  return createDirectoryClient(requestConfig(apiOrigin(), undefined, cache))
}

export function publicCommunityClient() {
  return createCommunityClient(requestConfig(apiOrigin()))
}

export async function authenticatedClients() {
  const origin = apiOrigin()
  const configuredWebOrigin = process.env.NEXT_PUBLIC_WEB_URL
  const webOrigin = configuredWebOrigin
    ? parseApiOrigin(configuredWebOrigin)
    : process.env.NODE_ENV !== "production"
      ? new URL("http://127.0.0.1:3000")
      : null

  // Host-only cookies can cross local ports on the same hostname.
  if (
    !webOrigin ||
    webOrigin.hostname !== origin.hostname ||
    webOrigin.protocol !== origin.protocol
  ) {
    throw new ApiClientError({
      statusCode: 503,
      code: "SESSION_TRANSPORT_UNAVAILABLE",
      message: "এই পরিবেশে অ্যাকাউন্ট সেবা উপলব্ধ নয়।",
    })
  }

  const [incomingCookies, incomingHeaders] = await Promise.all([
    cookies(),
    headers(),
  ])
  const cookie = sessionCookieHeader(incomingCookies.getAll())
  if (!cookie) {
    throw new ApiClientError({
      statusCode: 401,
      code: "UNAUTHORIZED",
      message: "অনুগ্রহ করে লগইন করুন।",
    })
  }
  const config = requestConfig(origin, {
    cookie,
    webOrigin: webOrigin.origin,
    requestOrigin: incomingHeaders.get("origin"),
  })
  return {
    account: createAccountClient(config),
    community: createCommunityClient(config),
    media: createMediaClient(config),
    auth: createApiClient(config),
  }
}

export async function getPublicData<T>(
  response: Promise<{ data: T }>,
): Promise<T> {
  try {
    return (await response).data
  } catch (error) {
    if (error instanceof ApiClientError && error.statusCode === 404) notFound()
    if (error instanceof ZodError) {
      throw new Error("The API returned an invalid response", { cause: error })
    }
    throw error
  }
}

export function publicMediaUrl(path: string | null | undefined) {
  if (!path || !/^\/api\/v1\/media\/[a-f\d-]{36}$/i.test(path)) return undefined
  return new URL(path, apiOrigin()).href
}
