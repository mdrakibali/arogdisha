import { describe, expect, it } from "vitest"

const configuredOrigin = process.env.AROGDISHA_WEB_TEST_ORIGIN
const origin = configuredOrigin ? new URL(configuredOrigin) : undefined
if (
  origin &&
  (origin.protocol !== "http:" || origin.hostname !== "127.0.0.1")
) {
  throw new Error("Runtime checks require an isolated Web server on 127.0.0.1")
}

describe.skipIf(!origin)("ViNext and local Worker integration", () => {
  it("renders a real API search result and a genuinely empty filtered result", async () => {
    const found = await fetch(new URL("/search?q=CBC&type=test", origin))
    expect(found.status).toBe(200)
    expect(await found.text()).toContain('href="/test-prices/cbc"')

    const empty = await fetch(
      new URL("/search?q=phase03-does-not-exist&type=doctor", origin),
    )
    expect(empty.status).toBe(200)
    expect(await empty.text()).toContain("কোনো ফলাফল পাওয়া যায়নি")
  }, 20_000)

  it("preserves the requested page and public filter state", async () => {
    const response = await fetch(
      new URL("/doctors?upazila=sadar&page=2", origin),
    )
    const body = await response.text()
    expect(response.status).toBe(200)
    expect(body).toContain("কোনো প্রকাশিত ফলাফল পাওয়া যায়নি")
    expect(body).toContain('href="/doctors?upazila=sadar"')
  }, 20_000)

  it("keeps directory search controls and real clinic detail links in the original layout", async () => {
    const response = await fetch(new URL("/clinics?upazila=sadar", origin))
    const body = await response.text()
    expect(response.status).toBe(200)
    expect(body).toContain('id="clinics-directory-heading"')
    expect(body).toContain('id="clinics-list-heading"')
    expect(body).toContain('data-slot="select-trigger"')
    expect(body).toContain('href="/clinics/sample-diagnostic-sadar"')
  }, 20_000)

  it("returns true not-found and redirects an anonymous account request to login", async () => {
    const missing = await fetch(
      new URL("/doctors/no-such-doctor-phase03", origin),
    )
    expect(missing.status).toBe(404)
    const account = await fetch(new URL("/account", origin), {
      redirect: "manual",
    })
    expect(account.status).toBe(307)
    expect(account.headers.get("location")).toContain("/login?next=%2Faccount")
  }, 20_000)
})
