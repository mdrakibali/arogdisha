import { memoryAdapter } from "better-auth/adapters/memory"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { app } from "../src/app"
import { createAuth } from "../src/lib/auth/auth"
import type { Bindings } from "../src/types/env"
import { databaseFixture } from "./helpers/pg-fixture"

type Fixture = ReturnType<typeof databaseFixture>
const storage = vi.hoisted(() => ({
  tables: {
    user: [] as Record<string, unknown>[],
    session: [] as Record<string, unknown>[],
    account: [] as Record<string, unknown>[],
    verification: [] as Record<string, unknown>[],
    jwks: [] as Record<string, unknown>[],
  },
  connection: vi.fn<() => { db: Fixture["db"]; close: () => Promise<void> }>(),
}))
vi.mock("better-auth/adapters/drizzle", () => ({
  drizzleAdapter: () => memoryAdapter(storage.tables),
}))
vi.mock("../src/db", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/db")>()),
  createDatabaseConnection: async () => storage.connection(),
}))

const origin = "http://127.0.0.1:8787"
const webOrigin = "http://127.0.0.1:3000"
const env: Bindings = {
  APP_ENV: "test",
  BETTER_AUTH_URL: origin,
  BETTER_AUTH_SECRET: "synthetic-test-secret-fixture-not-for-deployment",
  GOOGLE_CLIENT_ID: "synthetic-client.apps.googleusercontent.com",
  GOOGLE_CLIENT_SECRET: "synthetic-client-test-fixture",
}
const now = new Date("2026-01-15T12:00:00.000Z")
const user = {
  id: "fixture-user",
  name: "Test User",
  email: "fixture@example.invalid",
  emailVerified: true,
  image: null,
  role: "USER",
  status: "ACTIVE",
  createdAt: now,
  updatedAt: now,
}

let cookie: string
let bearer: string

beforeEach(async () => {
  // JWT and session assertions share one wall clock even when other suites
  // delay this worker across second boundaries. Async I/O uses real timers.
  vi.useFakeTimers({ toFake: ["Date"] })
  vi.setSystemTime(now)
  for (const rows of Object.values(storage.tables)) rows.length = 0
  storage.tables.user.push({ ...user })
  const db = databaseFixture([["ACTIVE"]]).db
  const auth = createAuth(env, db)
  const ctx = await auth.$context
  const session = await ctx.internalAdapter.createSession(user.id)
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(env.BETTER_AUTH_SECRET),
    {
      name: "HMAC",
      hash: "SHA-256",
    },
    false,
    ["sign"],
  )
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(session.token),
  )
  bearer =
    session.token +
    "." +
    btoa(String.fromCharCode(...new Uint8Array(signature)))
  cookie = ctx.authCookies.sessionToken.name + "=" + encodeURIComponent(bearer)
  connect()
})

afterEach(() => vi.useRealTimers())

function connect(...responses: Parameters<typeof databaseFixture>) {
  const fixture = databaseFixture(...responses)
  const close = vi.fn(async () => {})
  storage.connection.mockReset().mockReturnValue({ db: fixture.db, close })
  return { ...fixture, close }
}

function request(path: string, init: RequestInit = {}) {
  return app.request(origin + path, init, env)
}

describe("Better Auth credentials through the Hono router", () => {
  it("uses the same live identity for cookie and signed bearer and omits credentials in the response", async () => {
    for (const headers of [
      new Headers({ cookie }),
      new Headers({ authorization: "Bearer " + bearer }),
    ]) {
      const response = await request("/api/v1/me", { headers })
      expect(response.status).toBe(200)
      expect(response.headers.get("Cache-Control")).toContain("no-store")
      expect(await response.json()).toMatchObject({
        data: { id: user.id, role: "USER" },
      })
    }
  })

  it("rejects missing, invalid, unsigned, mixed, expired, and revoked credentials", async () => {
    expect((await request("/api/v1/me")).status).toBe(401)
    expect(
      (
        await request("/api/v1/me", {
          headers: { authorization: "Bearer invalid" },
        })
      ).status,
    ).toBe(401)
    expect(
      (
        await request("/api/v1/me", {
          headers: { authorization: "Bearer " + bearer.split(".")[0] },
        })
      ).status,
    ).toBe(401)
    expect(
      (
        await request("/api/v1/me", {
          headers: { cookie, authorization: "Bearer " + bearer },
        })
      ).status,
    ).toBe(400)
    const session = storage.tables.session[0]
    session.expiresAt = new Date(0)
    expect((await request("/api/v1/me", { headers: { cookie } })).status).toBe(
      401,
    )
    storage.tables.session.length = 0
    expect(
      (
        await request("/api/v1/me", {
          headers: { authorization: "Bearer " + bearer },
        })
      ).status,
    ).toBe(401)
  })

  it("blocks suspended users and allows official logout with cookie expiry", async () => {
    storage.tables.user[0].status = "SUSPENDED"
    expect((await request("/api/v1/me", { headers: { cookie } })).status).toBe(
      403,
    )
    expect(
      (await request("/api/auth/token", { headers: { cookie } })).status,
    ).toBe(403)
    const signedOut = await request("/api/auth/sign-out", {
      method: "POST",
      headers: { cookie, origin: webOrigin },
    })
    expect(signedOut.status).toBe(200)
    expect(
      signedOut.headers
        .getSetCookie()
        .some((value) => value.includes("Max-Age=0")),
    ).toBe(true)
    expect((await request("/api/v1/me", { headers: { cookie } })).status).toBe(
      401,
    )
  })

  it("lists own sessions and revokes them through the official protocol", async () => {
    const list = await request("/api/auth/list-sessions", {
      headers: { cookie },
    })
    expect(list.status).toBe(200)
    expect(await list.json()).toMatchObject([{ userId: user.id }])
    const response = await request("/api/auth/revoke-sessions", {
      method: "POST",
      headers: { cookie, origin: webOrigin },
    })
    expect(response.status).toBe(200)
    expect(
      (
        await request("/api/v1/me", {
          headers: { authorization: "Bearer " + bearer },
        })
      ).status,
    ).toBe(401)
  })

  it("enforces cookie write origin, strict profile fields, and one connection for the update", async () => {
    const { queries, close } = connect([
      [
        user.id,
        "Changed User",
        user.email,
        true,
        null,
        "USER",
        "ACTIVE",
        now,
        now,
      ],
    ])
    const patch = (origin: string, body: unknown) =>
      request("/api/v1/me", {
        method: "PATCH",
        headers: { cookie, origin, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
    expect(
      (await patch("https://untrusted.example", { name: "Changed User" }))
        .status,
    ).toBe(403)
    expect(
      (await patch(webOrigin, { name: "Changed User", role: "ADMIN" })).status,
    ).toBe(400)
    const result = await patch(webOrigin, { name: "Changed User" })
    expect(result.status).toBe(200)
    expect(await result.json()).toMatchObject({
      data: { name: "Changed User" },
    })
    expect(queries).toHaveLength(1)
    expect(queries[0].params).toContain(user.id)
    expect(close).toHaveBeenCalledTimes(2)
    expect(result.headers.get("Access-Control-Allow-Origin")).toBe(webOrigin)
  })

  it("starts Google authorization with provider state, S256 PKCE, and only identity scopes", async () => {
    const signIn = (callbackURL: string, scopes?: string[]) =>
      request("/api/auth/sign-in/social", {
        method: "POST",
        headers: { origin: webOrigin, "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: "google",
          callbackURL,
          scopes,
          disableRedirect: true,
        }),
      })
    const response = await signIn(webOrigin + "/account")
    expect(response.status).toBe(200)
    const data: { url: string } = await response.json()
    const authURL = new URL(data.url)
    expect(authURL.origin).toBe("https://accounts.google.com")
    expect(authURL.searchParams.get("redirect_uri")).toBe(
      origin + "/api/auth/callback/google",
    )
    expect(authURL.searchParams.get("state")).toBeTruthy()
    expect(authURL.searchParams.get("code_challenge")).toBeTruthy()
    expect(authURL.searchParams.get("code_challenge_method")).toBe("S256")
    expect(new Set(authURL.searchParams.get("scope")?.split(" "))).toEqual(
      new Set(["openid", "email", "profile"]),
    )
    const rejected = [
      "https://untrusted.example/account",
      "https://evil.127.0.0.1:3000/account",
      "http://127.0.0.1:3000.evil.example/account",
      "//evil.example/account",
      "/%2F%2Fevil.example",
      "javascript:alert(1)",
      "http://user:pass@127.0.0.1:3000/account",
      "http://127.0.0.1:3000\\@evil.example",
      "not-a-url",
      "arogdisha://auth/callback",
    ]
    for (const callbackURL of rejected) {
      expect((await signIn(callbackURL)).status, callbackURL).toBe(403)
    }
    const admin = await signIn("http://127.0.0.1:3001/dashboard")
    expect(admin.status).toBe(200)
    const relative = await signIn("/account")
    expect(relative.status).toBe(200)
    const missing = await request("/api/auth/sign-in/social", {
      method: "POST",
      headers: { origin: webOrigin, "Content-Type": "application/json" },
      body: JSON.stringify({ provider: "google", disableRedirect: true }),
    })
    expect(missing.status).toBe(200)
    const callbacks = await request("/api/auth/sign-in/social", {
      method: "POST",
      headers: { origin: webOrigin, "Content-Type": "application/json" },
      body: JSON.stringify({
        provider: "google",
        callbackURL: webOrigin + "/account",
        errorCallbackURL: "https://evil.example/error",
        newUserCallbackURL: webOrigin + "/welcome",
        disableRedirect: true,
      }),
    })
    expect(callbacks.status).toBe(403)
    const mobileEnv = {
      ...env,
      MOBILE_AUTH_CALLBACK_URLS: "arogdisha://auth/callback",
    }
    const native = await app.request(
      origin + "/api/auth/sign-in/social",
      {
        method: "POST",
        headers: { origin: webOrigin, "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: "google",
          callbackURL: "arogdisha://auth/callback",
          disableRedirect: true,
        }),
      },
      mobileEnv,
    )
    expect(native.status).toBe(200)
    expect(
      (await signIn(webOrigin, ["https://www.googleapis.com/auth/drive"]))
        .status,
    ).toBe(400)
  })
})

describe("ES256 access JWTs", () => {
  function jwtRequest(token: string) {
    return request("/api/v1/me", {
      headers: { authorization: "Bearer " + token },
    })
  }

  function liveSessionRow(role = "USER", status = "ACTIVE") {
    return [
      user.id,
      user.name,
      user.email,
      true,
      null,
      role,
      status,
      now,
      now,
      storage.tables.session[0].id,
      user.id,
      storage.tables.session[0].expiresAt,
    ]
  }

  it("issues short-lived JWTs, exposes public keys, and rechecks session, account, and role", async () => {
    const response = await request("/api/auth/token", { headers: { cookie } })
    expect(
      response.status,
      "An active fixture session should issue a token",
    ).toBe(200)
    const result: { token: string } = await response.json()
    const payload: unknown = JSON.parse(
      Buffer.from(result.token.split(".")[1], "base64url").toString("utf8"),
    )
    expect(payload).toMatchObject({
      sub: user.id,
      sid: storage.tables.session[0].id,
      iss: origin,
      aud: origin + "/api/v1",
    })
    expect(payload).not.toHaveProperty("email")
    const jwks = await request("/api/auth/jwks")
    expect(jwks.status).toBe(200)
    const keySet: { keys: Record<string, unknown>[] } = await jwks.json()
    expect(keySet.keys[0]).toMatchObject({ alg: "ES256", kty: "EC" })
    expect(keySet.keys[0]).not.toHaveProperty("d")

    const { queries } = connect(
      [liveSessionRow("ADMIN")],
      [], // GET /me delegation lookup
      [liveSessionRow("USER")],
      [], // GET /me delegation lookup
      [liveSessionRow("USER", "SUSPENDED")],
      [],
    )
    expect(await (await jwtRequest(result.token)).json()).toMatchObject({
      data: { role: "ADMIN" },
    })
    expect(await (await jwtRequest(result.token)).json()).toMatchObject({
      data: { role: "USER" },
    })
    expect((await jwtRequest(result.token)).status).toBe(403)
    expect((await jwtRequest(result.token)).status).toBe(401)
    expect(queries[0].params).toContain(storage.tables.session[0].id)
  })

  it("rejects invalid signature, algorithm, signing key, audience, issuer, expiry, and not-before", async () => {
    const auth = createAuth(env, databaseFixture().db)
    const iat = Math.floor(Date.now() / 1000)
    const claims = {
      sub: user.id,
      sid: storage.tables.session[0].id,
      iat,
      exp: iat + 60,
    }
    const sign = async (override: Record<string, unknown> = {}) =>
      (
        await auth.api.signJWT({
          body: { payload: { ...claims, ...override } },
        })
      ).token
    const valid = await sign()
    const [header, encodedPayload, signature] = valid.split(".")
    const replaceHeader = (fields: Record<string, string>) => {
      const original = JSON.parse(
        Buffer.from(header, "base64url").toString("utf8"),
      )
      return [
        Buffer.from(JSON.stringify({ ...original, ...fields })).toString(
          "base64url",
        ),
        encodedPayload,
        signature,
      ].join(".")
    }
    const tokens = [
      [
        header,
        encodedPayload,
        (signature[0] === "A" ? "B" : "A") + signature.slice(1),
      ].join("."),
      replaceHeader({ alg: "HS256" }),
      replaceHeader({ kid: "unknown-fixture-key" }),
      await sign({ iss: "https://wrong.example" }),
      await sign({ aud: "https://wrong.example" }),
      await sign({ iat: iat - 120, exp: iat - 60 }),
      await sign({ nbf: iat + 30 }),
    ]
    const { queries } = connect()
    for (const token of tokens)
      expect((await jwtRequest(token)).status).toBe(401)
    expect(queries).toHaveLength(0)
  })

  it("signs in on the Web and Admin hosts and on no other host", async () => {
    const deployed: Bindings = {
      ...env,
      APP_ENV: "production",
      BETTER_AUTH_URL: "https://api.example.test",
      WEB_APP_URL: "https://example.test",
      ADMIN_APP_URL: "https://admin.example.test",
      LIMIT_AUTH: { limit: async () => ({ success: true }) },
    }
    const callbackHost = async (host: string) => {
      connect()
      const response = await app.request(
        `${host}/api/auth/sign-in/social`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Origin: "https://example.test",
          },
          body: JSON.stringify({ provider: "google", callbackURL: "/" }),
        },
        deployed,
      )
      const { url } = (await response.json()) as { url: string }
      return new URL(new URL(url).searchParams.get("redirect_uri")!).origin
    }
    await expect(callbackHost("https://example.test")).resolves.toBe(
      "https://example.test",
    )
    await expect(callbackHost("https://admin.example.test")).resolves.toBe(
      "https://admin.example.test",
    )
    for (const other of ["https://evil.test", "https://x.example.test"])
      await expect(callbackHost(other)).resolves.toBe(
        "https://api.example.test",
      )
  })
})
