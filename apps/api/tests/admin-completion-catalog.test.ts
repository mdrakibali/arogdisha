import { describe, expect, it, vi } from "vitest"

import { app } from "../src/app"
import { createDatabaseConnection } from "../src/db"
import { resolveBetterAuthSession } from "../src/lib/auth/authenticated-session"
import {
  auditInserts,
  authSession,
  bearer,
  expectNoInternalFields,
  fixtureFor,
  jsonHeaders,
  sampleId,
  sqlOf,
  testEnv,
} from "./helpers/admin-session"

vi.mock("../src/db", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/db")>()),
  createDatabaseConnection: vi.fn(),
}))
vi.mock("../src/lib/auth/authenticated-session", async (importOriginal) => ({
  ...(await importOriginal<
    typeof import("../src/lib/auth/authenticated-session")
  >()),
  resolveBetterAuthSession: vi.fn(),
}))

function mount(
  role: Parameters<typeof authSession>[0],
  ...responses: Parameters<typeof fixtureFor>
) {
  const fixture = fixtureFor(...responses)
  vi.mocked(createDatabaseConnection).mockResolvedValueOnce({
    db: fixture.db,
    close: vi.fn().mockResolvedValue(undefined),
  })
  vi.mocked(resolveBetterAuthSession).mockResolvedValueOnce(authSession(role))
  return fixture
}

const specialtyUrl = `/api/v1/admin/specialties/${sampleId}`
const testUrl = `/api/v1/admin/tests/${sampleId}`
const send = (method: string, path: string, body?: unknown) =>
  app.request(
    path,
    {
      method,
      headers: body ? jsonHeaders : bearer,
      body: body ? JSON.stringify(body) : undefined,
    },
    testEnv,
  )
const specialtyRow = [sampleId, "cardiology", "হৃদরোগ", "heart", null]
const testRow = [
  sampleId,
  "cbc",
  "blood",
  "Complete Blood Count",
  "CBC",
  ["cbc"],
]

describe("admin specialties GET/PATCH", () => {
  it("rejects anonymous callers with 401", async () => {
    expect((await app.request(specialtyUrl)).status).toBe(401)
    expect((await app.request(specialtyUrl, { method: "PATCH" })).status).toBe(
      401,
    )
  })

  it.each(["USER", "VERIFIER"] as const)("denies %s with 403", async (role) => {
    mount(role)
    expect((await send("GET", specialtyUrl)).status).toBe(403)
    mount(role)
    expect(
      (await send("PATCH", specialtyUrl, { name: "Cardiology" })).status,
    ).toBe(403)
  })

  it("rejects bad ids, unknown keys (slug is immutable) and empty bodies with 400", async () => {
    mount("ADMIN")
    expect((await send("GET", "/api/v1/admin/specialties/nope")).status).toBe(
      400,
    )
    mount("ADMIN")
    expect((await send("PATCH", specialtyUrl, { slug: "x" })).status).toBe(400)
    mount("ADMIN")
    expect((await send("PATCH", specialtyUrl, {})).status).toBe(400)
  })

  it("reads one specialty and 404s when missing", async () => {
    mount("MODERATOR", [specialtyRow])
    const res = await send("GET", specialtyUrl)
    expect(res.status).toBe(200)
    expect(await res.json()).toMatchObject({
      data: { id: sampleId, slug: "cardiology", description: null },
    })
    mount("MODERATOR", [])
    expect((await send("GET", specialtyUrl)).status).toBe(404)
  })

  it("updates without touching the slug, audits, and 404s when missing", async () => {
    const { queries } = mount("MODERATOR", [], [[sampleId]], [specialtyRow], [])
    const res = await send("PATCH", specialtyUrl, {
      name: "হৃদরোগ",
      iconName: "heart",
    })
    expect(res.status).toBe(200)
    expect(sqlOf(queries)).toEqual([
      "begin",
      expect.stringContaining("for update"),
      expect.stringMatching(
        /^update "specialties" set "name" = \$1, "icon_name" = \$2 where/,
      ),
      expect.stringMatching(/^insert into "audit_events"/),
      "commit",
    ])
    expect(auditInserts(queries)[0]?.params).toEqual(
      expect.arrayContaining(["SPECIALTY_UPDATED", "specialty", sampleId]),
    )
    const missing = mount("ADMIN", [], [])
    expect((await send("PATCH", specialtyUrl, { name: "হৃদরোগ" })).status).toBe(
      404,
    )
    expect(missing.queries.at(-1)?.query).toBe("rollback")
  })
})

describe("admin tests catalog GET/PATCH", () => {
  it("rejects anonymous callers with 401", async () => {
    expect((await app.request(testUrl)).status).toBe(401)
    expect((await app.request(testUrl, { method: "PATCH" })).status).toBe(401)
  })

  it("denies USER with 403 and validates ids and bodies with 400", async () => {
    mount("USER")
    expect((await send("GET", testUrl)).status).toBe(403)
    mount("USER")
    expect((await send("PATCH", testUrl, { name: "CBC test" })).status).toBe(
      403,
    )
    mount("ADMIN")
    expect((await send("GET", "/api/v1/admin/tests/nope")).status).toBe(400)
    mount("ADMIN")
    expect((await send("PATCH", testUrl, { category: "dental" })).status).toBe(
      400,
    )
    mount("ADMIN")
    expect((await send("PATCH", testUrl, {})).status).toBe(400)
  })

  it("reads one test item for a verifier and 404s when missing", async () => {
    mount("VERIFIER", [testRow])
    const res = await send("GET", testUrl)
    expect(res.status).toBe(200)
    expect(await res.json()).toMatchObject({
      data: { id: sampleId, category: "blood", keywords: ["cbc"] },
    })
    mount("VERIFIER", [])
    expect((await send("GET", testUrl)).status).toBe(404)
  })

  it("updates a test for a moderator, audits it, and exposes no internal fields", async () => {
    const { queries } = mount("MODERATOR", [], [[sampleId]], [testRow], [])
    const res = await send("PATCH", testUrl, {
      name: "Complete Blood Count",
      keywords: ["cbc"],
    })
    expect(res.status).toBe(200)
    expectNoInternalFields(await res.json())
    expect(sqlOf(queries)).toEqual([
      "begin",
      expect.stringContaining("for update"),
      expect.stringMatching(
        /^update "medical_tests" set "name" = \$1, "keywords" = \$2/,
      ),
      expect.stringMatching(/^insert into "audit_events"/),
      "commit",
    ])
    expect(auditInserts(queries)[0]?.params).toEqual(
      expect.arrayContaining([
        "MEDICAL_TEST_UPDATED",
        "medical_test",
        sampleId,
      ]),
    )
  })

  it("applies the same unscoped-verifier rule as catalog creation", async () => {
    const denied = mount("VERIFIER", [], [{ allowed: false }])
    expect(
      (await send("PATCH", testUrl, { name: "Complete Blood Count" })).status,
    ).toBe(403)
    expect(denied.queries.at(-1)?.query).toBe("rollback")

    mount("VERIFIER", [], [{ allowed: true }], [[sampleId]], [testRow], [])
    expect(
      (await send("PATCH", testUrl, { name: "Complete Blood Count" })).status,
    ).toBe(200)
  })

  it("returns 404 when the test does not exist", async () => {
    const { queries } = mount("ADMIN", [], [])
    expect(
      (await send("PATCH", testUrl, { name: "Complete Blood Count" })).status,
    ).toBe(404)
    expect(queries.at(-1)?.query).toBe("rollback")
  })
})
