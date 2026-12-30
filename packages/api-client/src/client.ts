import { ApiErrorResponseSchema } from "@arogdisha/contracts"
import type { z } from "zod"

export class ApiClientError extends Error {
  public readonly statusCode: number
  public readonly code: string
  public readonly details?: Record<string, string>

  constructor(options: {
    statusCode: number
    code: string
    message: string
    details?: Record<string, string>
  }) {
    super(options.message)
    this.statusCode = options.statusCode
    this.code = options.code
    this.details = options.details
  }
}

/** The reason the API gave, or a general sentence when it gave none. */
export async function apiErrorOf(response: Response) {
  const body: unknown = await response.json().catch(() => null)
  const { data } = ApiErrorResponseSchema.safeParse(body)
  return new ApiClientError({
    statusCode: response.status,
    code: data?.error.code ?? "HTTP_ERROR",
    message:
      data?.error.message ?? "অনুরোধ সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
    details: data?.error.details,
  })
}

export interface ApiClientConfig {
  baseUrl: string
  credentials?: RequestCredentials
  fetcher?: typeof fetch
  getBearerCredential?: () => string | null | Promise<string | null>
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
  body?: unknown
  headers?: Record<string, string>
  signal?: AbortSignal
  redirect?: RequestRedirect
}

export function createApiClient(config: ApiClientConfig) {
  const baseUrl = config.baseUrl.replace(/\/$/, "")
  const fetcher = config.fetcher ?? fetch
  const credentials = config.credentials ?? "include"

  async function request<T>(
    path: string,
    schema: z.ZodType<T>,
    options: ApiRequestOptions = {},
  ): Promise<T> {
    const headers = new Headers(options.headers)
    // The API refuses a write without this type, also when there is no body.
    const writes = options.method !== undefined && options.method !== "GET"
    if (writes && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json")
    }
    const bearer = await config.getBearerCredential?.()
    if (bearer) headers.set("Authorization", `Bearer ${bearer}`)
    const usesAuthorization = headers.has("Authorization")

    const response = await fetcher(`${baseUrl}${path}`, {
      method: options.method ?? "GET",
      headers,
      credentials: usesAuthorization ? "omit" : credentials,
      redirect: usesAuthorization ? "error" : (options.redirect ?? "follow"),
      signal: options.signal,
      ...(options.body !== undefined
        ? { body: JSON.stringify(options.body) }
        : {}),
    })

    if (!response.ok) throw await apiErrorOf(response)

    const rawJson: unknown = await response.json().catch(() => null)
    return schema.parse(rawJson)
  }

  return { request }
}
