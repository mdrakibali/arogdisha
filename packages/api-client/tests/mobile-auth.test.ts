import { describe, expect, it, vi } from "vitest"

import { createMobileAuthClient } from "../src"

describe("mobile authentication transport", () => {
  it("opens the browser without a verifier and exchanges without cookies or bearer credentials", async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        Response.json({
          success: true,
          message: "Issued",
          timestamp: new Date().toISOString(),
          data: {
            accessToken: "fixture-jwt",
            refreshToken: "99cb00ad-953d-479b-980c-fc89a947a6ad",
            expiresIn: 300,
            tokenType: "Bearer",
          },
        }),
      )
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
    const client = createMobileAuthClient({
      baseUrl: "https://api.example.test",
      fetcher,
      getBearerCredential: () => "fixture-current-jwt",
    })
    const callbackURL = "https://app.example.test/auth/callback"
    const authorize = new URL(
      client.authorizationUrl({
        callbackURL,
        challenge: "a".repeat(43),
        state: "b".repeat(24),
      }),
    )
    expect(authorize.pathname).toBe("/api/v1/mobile-auth/authorize")
    expect(authorize.searchParams.has("verifier")).toBe(false)
    const result = await client.exchange({
      callbackURL,
      verifier: "x".repeat(43),
      code: "0e8af5ab-d5c8-4ff3-8615-a78ec32df2ca",
    })
    expect(result.data.accessToken).toBe("fixture-jwt")
    const [, exchange] = fetcher.mock.calls[0]!
    expect(exchange?.credentials).toBe("omit")
    expect(exchange?.redirect).toBe("error")
    expect(new Headers(exchange?.headers).has("Authorization")).toBe(false)
    await expect(client.revoke()).resolves.toBeNull()
    const [, revoke] = fetcher.mock.calls[1]!
    expect(new Headers(revoke?.headers).get("Authorization")).toBe(
      "Bearer fixture-current-jwt",
    )
  })
})
