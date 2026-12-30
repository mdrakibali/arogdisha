import { Hono } from "hono"
import { afterEach, describe, expect, it, vi } from "vitest"

import { app } from "../src/app"
import { errorHandler } from "../src/middleware/errorHandler.middleware"
import {
  cachePublicCatalog,
  invalidatePublicCatalog,
  invalidationGroups,
} from "../src/middleware/public-cache"
import {
  cacheEntryKey,
  publicCachePolicy,
} from "../src/middleware/public-cache-keys"
import {
  limitAdmin,
  limitPublicReads,
  rateLimit,
} from "../src/middleware/rate-limit"
import { limitCommunityWrites } from "../src/middleware/community-write-limit"
import { verifyTurnstile } from "../src/middleware/turnstile.middleware"
import { listHospitalFees } from "../src/modules/hospital/hospital.service"
import type { AppContext, AuthUser } from "../src/types/env"
import { databaseFixture } from "./helpers/pg-fixture"

afterEach(() => vi.unstubAllGlobals())

describe("edge rate limits", () => {
  it("uses a coarse anonymous bucket without trusted edge metadata and returns Retry-After", async () => {
    const limit = vi
      .fn<RateLimit["limit"]>()
      .mockResolvedValue({ success: false })
    const response = await app.request(
      "/api/auth/sign-in/social",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "CF-Connecting-IP": "192.0.2.1",
          "X-Forwarded-For": "192.0.2.2",
        },
        body: "{}",
      },
      { LIMIT_AUTH: { limit } },
    )
    expect(limit).toHaveBeenCalledWith({ key: "anonymous" })
    expect(response.status).toBe(429)
    expect(response.headers.get("Retry-After")).toBe("60")
    expect(await response.json()).toMatchObject({
      error: { code: "TOO_MANY_REQUESTS" },
    })
  })

  it("uses the authenticated principal across alternate paths and ignores request identifiers", async () => {
    const protectedApp = new Hono<AppContext>()
    const limit = vi
      .fn<RateLimit["limit"]>()
      .mockResolvedValue({ success: false })
    protectedApp.onError(errorHandler)
    protectedApp.use("*", async (c, next) => {
      c.set("user", { id: "fixture-user" } as AuthUser)
      await next()
    })
    protectedApp.use("*", rateLimit("correction"))
    protectedApp.all("*", (c) => c.text("unexpected"))
    for (const path of ["/records/a", "/records/b?userId=someone-else"]) {
      const response = await protectedApp.request(
        path,
        { method: "PATCH" },
        { LIMIT_CORRECTION: { limit } },
      )
      expect(response.status).toBe(429)
    }
    expect(limit.mock.calls).toEqual([
      [{ key: "user:fixture-user" }],
      [{ key: "user:fixture-user" }],
    ])
  })

  it("fails closed for auth when the service is missing or rejects, while health stays open", async () => {
    const request = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    }
    for (const binding of [
      undefined,
      { limit: vi.fn().mockRejectedValue(new Error("unavailable")) },
    ]) {
      const env = { APP_ENV: "staging", LIMIT_AUTH: binding }
      const response = await app.request(
        "/api/auth/sign-in/social",
        request,
        env,
      )
      expect(response.status).toBe(503)
      expect((await app.request("/api/v1/health", undefined, env)).status).toBe(
        200,
      )
    }
  })

  it("requires an authenticated account for user-only Admin limits", async () => {
    const protectedApp = new Hono<AppContext>()
    protectedApp.onError(errorHandler)
    protectedApp.use("*", limitAdmin)
    protectedApp.get("/api/v1/admin/dashboard", (c) => c.text("unexpected"))
    const response = await protectedApp.request(
      "/api/v1/admin/dashboard",
      undefined,
      {
        LIMIT_ADMIN_READ: {
          limit: vi.fn().mockResolvedValue({ success: true }),
        },
      },
    )
    expect(response.status).toBe(401)
  })

  it("leaves mobile authentication reads on their dedicated limiter", async () => {
    const limit = vi
      .fn<RateLimit["limit"]>()
      .mockResolvedValue({ success: false })
    const router = new Hono<AppContext>()
    router.onError(errorHandler)
    router.use("*", limitPublicReads)
    router.get("/api/v1/mobile-auth/authorize", (c) => c.text("mobile"))
    const response = await router.request(
      "/api/v1/mobile-auth/authorize",
      undefined,
      { LIMIT_DIRECTORY: { limit } },
    )
    expect(response.status).toBe(200)
    expect(limit).not.toHaveBeenCalled()
  })
})

describe("bounded public catalog caching", () => {
  function setup() {
    const entries = new Map<string, string>()
    const get = vi.fn(async (key: string, type?: string) => {
      const raw = entries.get(key)
      if (raw === undefined) return null
      return type === "json" ? (JSON.parse(raw) as unknown) : raw
    })
    const put = vi.fn(async (key: string, value: string) => {
      entries.set(key, value)
    })
    const remove = vi.fn(async (key: string) => {
      entries.delete(key)
    })
    const cache = { get, put, delete: remove } as unknown as KVNamespace
    const router = new Hono<AppContext>()
    let version = 0
    router.use("*", cachePublicCatalog)
    router.use("/api/v1/admin/*", invalidatePublicCatalog)
    router.get("/api/v1/tests", (c) => c.json({ version: ++version }))
    router.get("/api/v1/specialties", (c) => {
      c.header("Set-Cookie", "synthetic=1")
      return c.json({ secret: true })
    })
    router.get("/api/v1/admin/tests", (c) => c.json({ private: true }))
    router.patch("/api/v1/admin/tests/:id", (c) => c.json({ saved: true }))
    return {
      request: (path: string, init?: RequestInit) =>
        router.request(path, init, { CACHE: cache }),
      get,
      put,
      remove,
      entries,
    }
  }

  it("canonicalizes validated filters, separates variants and bounds keys", () => {
    const key = (query: string) => {
      const policy = publicCachePolicy(
        new URL(`https://api.example.test/api/v1/tests?${query}`),
      )
      return policy ? cacheEntryKey(policy, "0") : undefined
    }
    expect(key("category=blood&page=2")).toBe(
      key("page=02&category=blood&sort=name&limit=10"),
    )
    expect(key("page=1&category=blood")).not.toBe(key("page=2&category=blood"))
    expect(key("page=3&category=blood")).toBeDefined()
    for (const query of [
      "page=6",
      "page=1&page=2",
      "q=free-text",
      "category=unknown",
      "limit=40",
    ])
      expect(key(query)).toBeUndefined()
    expect(
      publicCachePolicy(
        new URL("https://api.example.test/api/v1/doctors?day=SATURDAY"),
      ),
    ).toBeUndefined()
    expect(
      publicCachePolicy(
        new URL("https://api.example.test/api/v1/emergency/contacts"),
      ),
    ).toBeUndefined()
    expect(
      publicCachePolicy(
        new URL("https://api.example.test/api/v1/hospital/fees"),
      ),
    ).toBeUndefined()
    expect(
      publicCachePolicy(
        new URL("https://api.example.test/api/v1/doctors/sample-doctor"),
      ),
    ).toBeUndefined()
    expect(
      publicCachePolicy(new URL("https://api.example.test/api/v1/home")),
    ).toBeUndefined()
  })

  it("handles hits, enforced expiry and invalidation after a committed-success response", async () => {
    const { request, entries, put } = setup()
    const path = "/api/v1/tests?category=blood&page=2"
    expect(await (await request(path)).json()).toEqual({ version: 1 })
    expect(await (await request(path)).json()).toEqual({ version: 1 })
    const policy = publicCachePolicy(
      new URL(`https://api.example.test${path}`),
    )!
    const key = cacheEntryKey(policy, "0")
    entries.set(
      key,
      JSON.stringify({
        expiresAt: 0,
        generation: "0",
        body: '{"version":1}',
      }),
    )
    expect(await (await request(path)).json()).toEqual({ version: 2 })
    await request("/api/v1/admin/tests/id", { method: "PATCH" })
    expect(
      put.mock.calls.some(
        ([entryKey, value]) =>
          entryKey === "public-cache:v2:gen:tests" &&
          typeof value === "string" &&
          value !== "1",
      ),
    ).toBe(true)
    expect(await (await request(path)).json()).toEqual({ version: 3 })
  })

  it("bypasses private, credentialed and Set-Cookie responses and falls back on KV failure", async () => {
    const { request, get, put } = setup()
    await request("/api/v1/tests", { headers: { Cookie: "synthetic=1" } })
    await request("/api/v1/tests", {
      headers: { Authorization: "Bearer synthetic" },
    })
    await request("/api/v1/admin/tests")
    expect(get).not.toHaveBeenCalled()
    await request("/api/v1/specialties")
    expect(
      put.mock.calls.some(([key]) => String(key).includes(":specialties:")),
    ).toBe(false)
    get.mockRejectedValueOnce(new Error("unavailable"))
    expect(await (await request("/api/v1/tests")).json()).toEqual({
      version: 3,
    })
    expect(put).not.toHaveBeenCalled()
  })

  it("maps mutations to the cache groups those writes actually change", () => {
    expect(invalidationGroups("/api/v1/reviews")).toEqual(["ratings"])
    expect(invalidationGroups("/api/v1/admin/reviews/id/approve")).toEqual([
      "ratings",
    ])
    expect(invalidationGroups("/api/v1/contributions")).toEqual([])
    expect(invalidationGroups("/api/v1/admin/specialties/id")).toEqual([
      "specialties",
      "doctors",
    ])
    expect(invalidationGroups("/api/v1/admin/doctors/id")).toEqual(["doctors"])
    expect(invalidationGroups("/api/v1/admin/chambers/id")).toEqual(["doctors"])
    expect(invalidationGroups("/api/v1/admin/tests/id")).toEqual(["tests"])
    expect(invalidationGroups("/api/v1/admin/test-prices/id")).toEqual([
      "tests",
    ])
    expect(invalidationGroups("/api/v1/admin/facilities/id")).toEqual([
      "clinics",
      "pharmacies",
      "bloodBanks",
      "hospital",
      "doctors",
    ])
    expect(invalidationGroups("/api/v1/admin/files/id")).toEqual([
      "clinics",
      "pharmacies",
      "bloodBanks",
      "hospital",
      "doctors",
    ])
    expect(invalidationGroups("/api/v1/admin/verification")).toEqual([
      "doctors",
      "clinics",
      "pharmacies",
      "bloodBanks",
      "hospital",
      "tests",
    ])
    expect(
      invalidationGroups("/api/v1/admin/contributions/id/approve"),
    ).toEqual([
      "specialties",
      "tests",
      "doctors",
      "clinics",
      "pharmacies",
      "bloodBanks",
      "hospital",
    ])
    expect(invalidationGroups("/api/v1/admin/contributions/id/reject")).toEqual(
      [],
    )
    expect(invalidationGroups("/api/v1/admin/users/id/status")).toEqual([])
  })

  it("rotates unique generation tokens and ignores a fill after a concurrent invalidation", async () => {
    const { request, entries, put } = setup()
    const path = "/api/v1/tests?category=blood&page=2"
    expect(await (await request(path)).json()).toEqual({ version: 1 })
    await Promise.all([
      request("/api/v1/admin/tests/id", { method: "PATCH" }),
      request("/api/v1/admin/tests/id", { method: "PATCH" }),
    ])
    const tokens = put.mock.calls
      .filter(([key]) => key === "public-cache:v2:gen:tests")
      .map(([, value]) => value)
    expect(tokens.length).toBeGreaterThanOrEqual(2)
    expect(new Set(tokens).size).toBe(tokens.length)
    expect(await (await request(path)).json()).toEqual({ version: 2 })

    const racing = new Hono<AppContext>()
    racing.use("*", cachePublicCatalog)
    racing.get("/api/v1/specialties", async (c) => {
      await (c.env.CACHE as KVNamespace).put(
        "public-cache:v2:gen:specialties",
        "rotated",
      )
      return c.json({ version: 1 })
    })
    const first = await racing.request("/api/v1/specialties", undefined, {
      CACHE: {
        get: async (key: string, type?: string) => {
          const raw = entries.get(key)
          if (raw === undefined) return null
          return type === "json" ? (JSON.parse(raw) as unknown) : raw
        },
        put: async (key: string, value: string) => {
          entries.set(key, value)
        },
      },
    })
    expect(await first.json()).toEqual({ version: 1 })
    expect(
      [...entries.keys()].some((key) =>
        key.startsWith("public-cache:v2:specialties:"),
      ),
    ).toBe(false)
  })

  it("still rate-limits a public cache hit", async () => {
    const entries = new Map<string, string>()
    const cache = {
      get: async (key: string, type?: string) => {
        const raw = entries.get(key)
        if (raw === undefined) return null
        return type === "json" ? (JSON.parse(raw) as unknown) : raw
      },
      put: async (key: string, value: string) => {
        entries.set(key, value)
      },
    } as unknown as KVNamespace
    const limit = vi
      .fn<RateLimit["limit"]>()
      .mockResolvedValueOnce({ success: true })
      .mockResolvedValueOnce({ success: true })
      .mockResolvedValueOnce({ success: false })
    const router = new Hono<AppContext>()
    router.onError(errorHandler)
    router.use("*", limitPublicReads)
    router.use("*", cachePublicCatalog)
    router.get("/api/v1/tests", (c) => c.json({ version: 1 }))
    const env = { CACHE: cache, LIMIT_DIRECTORY: { limit } }
    expect((await router.request("/api/v1/tests", undefined, env)).status).toBe(
      200,
    )
    expect((await router.request("/api/v1/tests", undefined, env)).status).toBe(
      200,
    )
    const limited = await router.request("/api/v1/tests", undefined, env)
    expect(limited.status).toBe(429)
    expect(limited.headers.get("Retry-After")).toBe("60")
  })
})

describe("browser and request hardening", () => {
  it("loads hospital fees with two queries and applies the published-parent filter", async () => {
    const { db, queries } = databaseFixture(
      [["hospital-id", null, null, null]],
      [],
    )
    await expect(listHospitalFees(db)).resolves.toEqual([])
    expect(queries).toHaveLength(2)
    expect(queries[0]?.params).toContain("PUBLISHED")
    expect(queries[1]?.query).toContain('from "hospital_fees"')
  })

  it("serves the browser handoff only for the configured HTTPS app link", async () => {
    const env = {
      APP_ENV: "test",
      BETTER_AUTH_URL: "https://api.example.test",
      MOBILE_AUTH_APP_LINK: "https://app.example.test/auth/callback",
    }
    const url = new URL("/api/v1/mobile-auth/authorize", env.BETTER_AUTH_URL)
    url.search = new URLSearchParams({
      callbackURL: env.MOBILE_AUTH_APP_LINK,
      challenge: "a".repeat(43),
      state: "b".repeat(24),
    }).toString()
    expect((await app.request(url.href, undefined, env)).status).toBe(200)
    url.searchParams.set(
      "callbackURL",
      "https://other.example.test/auth/callback",
    )
    expect((await app.request(url.href, undefined, env)).status).toBe(403)
  })
  it("rejects ambiguous queries, excessive offsets and unsupported payload types", async () => {
    expect((await app.request("/api/v1/tests?page=1&page=2")).status).toBe(400)
    expect((await app.request("/api/v1/doctors?page=1001")).status).toBe(400)
    expect(
      (
        await app.request("/api/v1/contributions", {
          method: "POST",
          body: "text",
        })
      ).status,
    ).toBe(415)
  })

  it("protects documentation with a per-response nonce and applies HSTS only on production HTTPS", async () => {
    const response = await app.request("/reference")
    const nonce = response.headers
      .get("Content-Security-Policy")
      ?.match(/'nonce-([^']+)'/)?.[1]
    expect(nonce).toBeTruthy()
    expect(await response.text()).toContain(`nonce="${nonce}"`)
    const production = await app.request(
      "https://api.arogdisha.app/health",
      undefined,
      { APP_ENV: "production" },
    )
    expect(production.headers.get("Strict-Transport-Security")).toBe(
      "max-age=31536000",
    )
    expect(response.headers.has("Strict-Transport-Security")).toBe(false)
  })

  it("rejects Turnstile replay, wrong action and hostname, and fails closed on provider failure", async () => {
    const router = new Hono<AppContext>()
    router.onError(errorHandler)
    router.post("/", async (c) => {
      await verifyTurnstile(c, "review")
      return c.text("accepted")
    })
    const env = {
      TURNSTILE_SECRET_KEY: "synthetic",
      TURNSTILE_HOSTNAMES: "arogdisha.app",
    }
    const request = () =>
      router.request(
        "/",
        { method: "POST", headers: { "X-Turnstile-Token": "fixture" } },
        env,
      )
    const response = {
      success: true,
      action: "review",
      hostname: "arogdisha.app",
      challenge_ts: new Date().toISOString(),
    }
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(Response.json(response))
      .mockResolvedValueOnce(
        Response.json({
          success: false,
          "error-codes": ["timeout-or-duplicate"],
        }),
      )
      .mockResolvedValueOnce(
        Response.json({ ...response, action: "correction" }),
      )
      .mockResolvedValueOnce(
        Response.json({ ...response, hostname: "different.example.test" }),
      )
      .mockResolvedValueOnce(
        Response.json({ ...response, challenge_ts: "2020-01-01T00:00:00Z" }),
      )
      .mockRejectedValueOnce(new Error("provider unavailable"))
    vi.stubGlobal("fetch", fetcher)
    expect((await request()).status).toBe(200)
    for (let i = 0; i < 4; i++) expect((await request()).status).toBe(403)
    expect((await request()).status).toBe(503)
  })

  it("requires Turnstile for cookie writes and ignores a mere Authorization header", async () => {
    const router = new Hono<AppContext>()
    router.onError(errorHandler)
    router.use("*", async (c, next) => {
      c.set("user", { id: "fixture-user" } as AuthUser)
      c.set("db", {
        execute: async () => ({ rows: [{ requests: 1 }] }),
      } as never)
      await next()
    })
    router.post("/api/v1/reviews", limitCommunityWrites, (c) =>
      c.text("accepted"),
    )
    router.post("/api/v1/contributions/:id/votes", limitCommunityWrites, (c) =>
      c.text("accepted"),
    )
    const env = {
      TURNSTILE_SECRET_KEY: "synthetic",
      TURNSTILE_HOSTNAMES: "arogdisha.app",
    }
    const cookieWrite = await router.request(
      "/api/v1/reviews",
      {
        method: "POST",
        headers: { Cookie: "better-auth.session_token=fixture" },
      },
      env,
    )
    expect(cookieWrite.status).toBe(400)

    const vote = await router.request(
      "/api/v1/contributions/fixture/votes",
      {
        method: "POST",
        headers: { Cookie: "better-auth.session_token=fixture" },
      },
      env,
    )
    expect(vote.status).toBe(200)

    const headerOnly = await router.request(
      "/api/v1/reviews",
      {
        method: "POST",
        headers: { Authorization: "Token fixture" },
      },
      env,
    )
    expect(headerOnly.status).toBe(401)

    const bearerWrite = await router.request(
      "/api/v1/reviews",
      {
        method: "POST",
        headers: { Authorization: "Bearer native-token" },
      },
      env,
    )
    expect(bearerWrite.status).toBe(200)
  })
})
