import { HealthResponseSchema } from "@arogdisha/contracts"
import { describe, expect, it } from "vitest"

import { app } from "../src/app"

describe("@arogdisha/api health and foundation endpoints", () => {
  it("GET /health returns 200 with contract-valid payload and X-Request-Id", async () => {
    const res = await app.request("/health")
    expect(res.status).toBe(200)
    expect(res.headers.get("x-request-id")).toBeTruthy()

    const body = await res.json()
    const parsed = HealthResponseSchema.safeParse(body)
    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data.status).toBe("ok")
      expect(parsed.data.requestId).toBe(res.headers.get("x-request-id"))
    }
  })

  it("GET /api/v1/health returns 200 with contract-valid payload", async () => {
    const res = await app.request("/api/v1/health")
    expect(res.status).toBe(200)

    const body = await res.json()
    const parsed = HealthResponseSchema.safeParse(body)
    expect(parsed.success).toBe(true)
  })

  it("enforces explicit CORS allowlist", async () => {
    const allowed = await app.request("/api/v1/health", {
      headers: { Origin: "http://127.0.0.1:3000" },
    })
    expect(allowed.headers.get("access-control-allow-origin")).toBe(
      "http://127.0.0.1:3000",
    )

    const disallowed = await app.request("/api/v1/health", {
      headers: { Origin: "https://untrusted.example.com" },
    })
    expect(disallowed.headers.get("access-control-allow-origin")).toBeNull()
  })

  it("returns standardized Bangla 404 error envelope for unknown routes", async () => {
    const res = await app.request("/api/v1/nonexistent")
    expect(res.status).toBe(404)

    const body = (await res.json()) as {
      error: { code: string; message: string }
    }
    expect(body.error.code).toBe("NOT_FOUND")
    expect(body.error.message).toBe("অনুরোধকৃত রুটটি পাওয়া যায়নি।")
  })

  it("serves OpenAPI 3.1.0 specification at /openapi.json", async () => {
    const res = await app.request("/openapi.json")
    expect(res.status).toBe(200)

    const spec = (await res.json()) as {
      openapi: string
      paths: Record<string, unknown>
    }
    expect(spec.openapi).toBe("3.1.0")
    expect(spec.paths["/health"]).toBeDefined()
    expect(spec.paths["/api/v1/health"]).toBeDefined()
  })
})

