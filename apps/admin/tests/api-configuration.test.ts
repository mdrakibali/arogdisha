import { afterEach, describe, expect, it, vi } from "vitest"

async function configuration(api: string, admin?: string) {
  vi.resetModules()
  vi.stubEnv("NODE_ENV", "development")
  vi.stubEnv("NEXT_PUBLIC_API_URL", api)
  vi.stubEnv("NEXT_PUBLIC_ADMIN_URL", admin)
  return import("../lib/api-configuration")
}

afterEach(() => vi.unstubAllEnvs())

describe("Admin's host-only Better Auth session transport", () => {
  it("canonicalizes localhost before OAuth starts and preserves the internal return URL", async () => {
    const { localAdminRedirect } = await configuration("http://127.0.0.1:8787")
    expect(
      localAdminRedirect(new URL("http://localhost:3001/login?next=%2Fdoctors"))
        ?.href,
    ).toBe("http://127.0.0.1:3001/login?next=%2Fdoctors")
    expect(
      localAdminRedirect(new URL("http://127.0.0.1:3001/login")),
    ).toBeNull()
  })

  it("honors an explicitly configured localhost API and canonicalizes its loopback alias", async () => {
    const { adminSessionOrigins, localAdminRedirect } = await configuration(
      "http://localhost:8787",
    )
    expect(adminSessionOrigins()?.admin).toBe("http://localhost:3001")
    expect(
      localAdminRedirect(new URL("http://127.0.0.1:3001/login"))?.hostname,
    ).toBe("localhost")
  })

  it("refuses to infer cookie sharing across deployed subdomains or unrelated hosts", async () => {
    const deployed = await configuration(
      "https://api.example.test",
      "https://admin.example.test",
    )
    expect(deployed.adminSessionOrigins()).toBeNull()
    const local = await configuration("http://127.0.0.1:8787")
    expect(
      local.localAdminRedirect(new URL("http://other.example.test:3001/login")),
    ).toBeNull()
    expect(
      local.localAdminRedirect(new URL("http://localhost:9000/login")),
    ).toBeNull()
  })
})
