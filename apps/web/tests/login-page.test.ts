import { describe, expect, it, vi } from "vitest"

const getCurrentProfile = vi.hoisted(() => vi.fn())
vi.mock("@/services/account.service", () => ({ getCurrentProfile }))
vi.mock("@/components/auth/login-card-client", () => ({
  LoginCardClient: () => null,
}))
vi.mock("@/components/shared/illustration", () => ({
  Illustration: () => null,
}))

import LoginPage from "@/app/(main)/login/page"

describe("login page", () => {
  it("still opens when the account service fails", async () => {
    getCurrentProfile.mockRejectedValueOnce(new Error("500"))
    const page = await LoginPage({ searchParams: Promise.resolve({}) })
    expect(JSON.stringify(page)).toContain('"unavailable":false')
  })
})
