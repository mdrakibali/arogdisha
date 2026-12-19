import { describe, expect, it } from "vitest"

import { app } from "../src/app"
import { validateRuntimeConfig } from "../src/config/env.config"
import { MAX_JSON_BODY_BYTES } from "../src/middleware/bodyLimit.middleware"
import {
  normalizeSearchQuery,
  resolveSortColumn,
  resolveSortOrder,
} from "../src/utils/query"

describe("@arogdisha/api Phase 04 core infrastructure", () => {
  it("validates runtime environment configuration with safe defaults", () => {
    const config = validateRuntimeConfig({
      APP_ENV: "staging",
      APP_NAME: "arogdisha-api",
      API_VERSION: "v1",
      LOG_LEVEL: "warn",
    })

    expect(config.APP_ENV).toBe("staging")
    expect(config.LOG_LEVEL).toBe("warn")

    expect(() => validateRuntimeConfig({ APP_ENV: "invalid-env" })).toThrow(
      /Invalid runtime environment configuration/,
    )
  })

  it("rejects non-origin CORS entries and refuses dev CORS fallbacks on unknown environments", async () => {
    for (const origin of [
      "*",
      "http://localhost:3000",
      "https://example.test/path",
    ]) {
      expect(() =>
        validateRuntimeConfig({
          APP_ENV: "production",
          CORS_ALLOWED_ORIGINS: origin,
        }),
      ).toThrow(/CORS_ALLOWED_ORIGINS/)
    }

    const response = await app.request(
      "/api/v1/health",
      {
        method: "OPTIONS",
        headers: {
          Origin: "http://localhost:3000",
          "Access-Control-Request-Method": "GET",
        },
      },
      { APP_ENV: "preview" },
    )
    expect(response.headers.get("Access-Control-Allow-Origin")).toBeNull()
  })

  it("handles CORS preflight OPTIONS requests for allowed origins only", async () => {
    const allowedPreflight = await app.request("/api/v1/health", {
      method: "OPTIONS",
      headers: {
        Origin: "http://127.0.0.1:3000",
        "Access-Control-Request-Method": "GET",
      },
    })
    expect(allowedPreflight.status).toBe(204)
    expect(allowedPreflight.headers.get("access-control-allow-origin")).toBe(
      "http://127.0.0.1:3000",
    )

    const disallowedPreflight = await app.request("/api/v1/health", {
      method: "OPTIONS",
      headers: {
        Origin: "https://evil.example.com",
        "Access-Control-Request-Method": "GET",
      },
    })
    expect(
      disallowedPreflight.headers.get("access-control-allow-origin"),
    ).toBeNull()
  })

  it("includes security headers on API responses", async () => {
    const res = await app.request("/api/v1/health")
    expect(res.headers.get("x-content-type-options")).toBe("nosniff")
    expect(res.headers.get("x-frame-options")).toBe("SAMEORIGIN")
  })

  it("rejects oversized request bodies with 413 PAYLOAD_TOO_LARGE", async () => {
    const res = await app.request("/api/v1/health", {
      method: "POST",
      headers: {
        "Content-Length": String(MAX_JSON_BODY_BYTES + 1),
      },
    })
    expect(res.status).toBe(413)

    const body = (await res.json()) as { error: { code: string } }
    expect(body.error.code).toBe("PAYLOAD_TOO_LARGE")
  })

  it("limits bodies without a content length, with a separate media allowance", async () => {
    const oversized = await app.request("/api/v1/health", {
      method: "POST",
      body: new Uint8Array(MAX_JSON_BODY_BYTES + 1),
    })
    expect(oversized.status).toBe(413)

    const media = await app.request("/api/v1/admin/files/upload", {
      method: "POST",
      body: new Uint8Array(MAX_JSON_BODY_BYTES + 1),
    })
    expect(media.status).toBe(401)
  })

  it("returns 503 without leaking connection details when DB is unavailable on /api/v1/ready", async () => {
    const res = await app.request("/api/v1/ready", undefined, {
      APP_ENV: "production",
    })
    expect(res.status).toBe(503)

    const body = (await res.json()) as {
      error: { code: string; message: string }
    }
    expect(body.error.code).toBe("SERVICE_UNAVAILABLE")
    expect(body.error.message).not.toContain("postgres://")
  })

  it("enforces sort column allowlist and normalizes search queries", () => {
    const allowed = { name: "name_col", createdAt: "created_at_col" } as const
    expect(resolveSortColumn(undefined, allowed, "name")).toBe("name_col")
    expect(resolveSortColumn("createdAt", allowed, "name")).toBe(
      "created_at_col",
    )
    expect(() => resolveSortColumn("password_hash", allowed, "name")).toThrow()

    expect(resolveSortOrder("desc")).toBe("desc")
    expect(resolveSortOrder("invalid")).toBe("asc")
    expect(normalizeSearchQuery("  ঠাকুরগাঁও   সদর  ")).toBe("ঠাকুরগাঁও সদর")
    expect(normalizeSearchQuery("   ")).toBeUndefined()
  })

  it("includes /api/v1/ready in OpenAPI 3.1.0 spec", async () => {
    const res = await app.request("/openapi.json")
    const spec = (await res.json()) as { paths: Record<string, unknown> }
    expect(spec.paths["/api/v1/ready"]).toBeDefined()
  })
})
