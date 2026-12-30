import { HealthResponseSchema } from "@arogdisha/contracts"
import { describe, expect, it, vi } from "vitest"
import { z } from "zod"

import { ApiClientError, createApiClient } from "../src/index"

describe("@arogdisha/api-client", () => {
  it("validates successful JSON responses against contract schemas", async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          status: "ok",
          service: "arogdisha-api",
          version: "0.1.0",
          environment: "development",
          requestId: "req-1",
          timestamp: "2026-12-18T06:00:00.000Z",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    )

    const client = createApiClient({
      baseUrl: "http://127.0.0.1:8787",
      fetcher: mockFetch,
    })

    const data = await client.request("/api/v1/health", HealthResponseSchema)
    expect(data.status).toBe("ok")
  })

  it("parses Bangla API error envelopes into ApiClientError", async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          error: {
            code: "NOT_FOUND",
            message: "অনুরোধকৃত রুটটি পাওয়া যায়নি।",
          },
        }),
        { status: 404, headers: { "Content-Type": "application/json" } },
      ),
    )

    const client = createApiClient({
      baseUrl: "http://127.0.0.1:8787",
      fetcher: mockFetch,
    })

    await expect(
      client.request("/api/v1/missing", HealthResponseSchema),
    ).rejects.toMatchObject({
      name: "Error",
      statusCode: 404,
      code: "NOT_FOUND",
      message: "অনুরোধকৃত রুটটি পাওয়া যায়নি।",
    } satisfies Partial<ApiClientError>)
  })

  it("marks every write as JSON, also one without a body", async () => {
    const mockFetch = vi.fn().mockResolvedValue(new Response("null"))
    const client = createApiClient({
      baseUrl: "http://127.0.0.1:8787",
      fetcher: mockFetch,
    })
    await client.request("/write", z.null(), { method: "POST" })
    await client.request("/read", z.null())
    const types = mockFetch.mock.calls.map(([, init]) =>
      init.headers.get("Content-Type"),
    )
    expect(types).toEqual(["application/json", null])
  })
})
