import { describe, expect, it, vi } from "vitest"

import { app } from "../src/app"
import { createDatabaseConnection } from "../src/db"
import { resolveBetterAuthSession } from "../src/lib/auth/authenticated-session"
import {
  at,
  auditInserts,
  authSession,
  bearer,
  expectNoInternalFields,
  fixtureFor,
  jsonHeaders,
  otherId,
  sampleId,
  sqlOf,
  testEnv,
  thirdId,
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

const url = `/api/v1/admin/ambulances/${sampleId}`
const ambulanceRow = [
  sampleId,
  "city-ambulance",
  "City Ambulance",
  thirdId,
  "sadar",
  "সদর",
  "Station road",
  "01700000000",
  null,
  "ICU",
  "Sadar",
  "1500.00",
  "DRAFT",
  "PENDING",
  null,
  null,
  at,
  at,
]
const send = (method: string, body?: unknown, path = url) =>
  app.request(
    path,
    {
      method,
      headers: jsonHeaders,
      body: body ? JSON.stringify(body) : undefined,
    },
    testEnv,
  )

describe("admin ambulances", () => {
  it("rejects anonymous callers with 401 on every method", async () => {
    for (const method of ["GET", "PATCH", "DELETE"]) {
      expect((await app.request(url, { method })).status).toBe(401)
    }
    expect((await app.request("/api/v1/admin/ambulances")).status).toBe(401)
  })

  it.each(["USER", "VERIFIER"] as const)("denies %s with 403", async (role) => {
    for (const [method, body] of [
      ["GET", undefined],
      ["PATCH", { name: "Renamed" }],
      ["DELETE", undefined],
    ] as const) {
      mount(role)
      expect((await send(method, body)).status).toBe(403)
    }
    mount(role)
    expect(
      (await send("GET", undefined, "/api/v1/admin/ambulances")).status,
    ).toBe(403)
  })

  it("rejects bad ids, unknown body keys, empty patches and invalid fares with 400", async () => {
    mount("ADMIN")
    expect(
      (await send("GET", undefined, "/api/v1/admin/ambulances/x")).status,
    ).toBe(400)
    mount("ADMIN")
    expect((await send("PATCH", { deletedBy: "x" })).status).toBe(400)
    mount("ADMIN")
    expect((await send("PATCH", {})).status).toBe(400)
    mount("ADMIN")
    expect((await send("PATCH", { publishedFareBdt: "-5" })).status).toBe(400)
  })

  it("lists with filters, typed items and no internal fields", async () => {
    const { queries } = mount("MODERATOR", [[1]], [ambulanceRow])
    const res = await app.request(
      "/api/v1/admin/ambulances?q=city&upazila=sadar&publicationStatus=DRAFT&vehicleType=ICU",
      { headers: bearer },
      testEnv,
    )
    expect(res.status).toBe(200)
    const body = (await res.json()) as {
      data: Record<string, unknown>[]
      meta: { total: number }
    }
    expect(body.meta.total).toBe(1)
    expect(body.data[0]).toMatchObject({
      id: sampleId,
      upazilaSlug: "sadar",
      address: "Station road",
      publishedFareBdt: "1500.00",
    })
    expectNoInternalFields(body.data)
    expect(queries[1]?.params).toEqual(
      expect.arrayContaining(["sadar", "DRAFT", "%ICU%", "%city%"]),
    )
  })

  it("reads one DRAFT ambulance and returns 404 when missing or archived", async () => {
    mount("ADMIN", [ambulanceRow])
    const ok = await send("GET")
    expect(ok.status).toBe(200)
    expectNoInternalFields(await ok.json())
    const { queries } = mount("ADMIN", [])
    expect((await send("GET")).status).toBe(404)
    expect(queries[0]?.query).toContain(
      '"ambulance_services"."deleted_at" is null',
    )
  })

  it("invalidates verification when a verified ambulance is edited (BR-003/BR-004)", async () => {
    const { queries } = mount(
      "ADMIN",
      [],
      [[thirdId, null, "VERIFIED"]],
      [],
      [],
      [ambulanceRow],
    )
    expect((await send("PATCH", { phonePrimary: "01000000000" })).status).toBe(
      200,
    )
    const update = queries.find((entry) =>
      /^update "ambulance_services"/.test(entry.query),
    )
    expect(update?.params).toContain("NEEDS_REVERIFICATION")
  })

  it("leaves an unverified ambulance status untouched on edit", async () => {
    const { queries } = mount(
      "ADMIN",
      [],
      [[thirdId, null, "PENDING"]],
      [],
      [],
      [ambulanceRow],
    )
    expect((await send("PATCH", { phonePrimary: "01000000000" })).status).toBe(
      200,
    )
    const update = queries.find((entry) =>
      /^update "ambulance_services"/.test(entry.query),
    )
    expect(update?.params).not.toContain("NEEDS_REVERIFICATION")
  })

  it("updates inside a transaction, audits the change and returns the typed item", async () => {
    const { queries } = mount(
      "MODERATOR",
      [],
      [[thirdId, null]],
      [],
      [],
      [ambulanceRow],
    )
    const res = await send("PATCH", {
      name: "City Ambulance",
      publicationStatus: "PUBLISHED",
    })
    expect(res.status).toBe(200)
    expectNoInternalFields(await res.json())
    expect(sqlOf(queries)).toEqual([
      "begin",
      expect.stringContaining("for update"),
      expect.stringMatching(/^update "ambulance_services"/),
      expect.stringMatching(/^insert into "audit_events"/),
      expect.stringContaining('from "ambulance_services"'),
      "commit",
    ])
    expect(auditInserts(queries)[0]?.params).toEqual(
      expect.arrayContaining([
        "fixture-actor",
        "AMBULANCE_UPDATED",
        "ambulance",
        sampleId,
      ]),
    )
  })

  it("returns 404 and rolls back when updating a missing ambulance", async () => {
    const { queries } = mount("ADMIN", [], [])
    expect((await send("PATCH", { name: "X Name" })).status).toBe(404)
    expect(sqlOf(queries).at(-1)).toBe("rollback")
    expect(auditInserts(queries)).toHaveLength(0)
  })

  it("rejects an unknown source or upazila with 400 before writing", async () => {
    const source = mount("ADMIN", [], [[thirdId, null]], [])
    expect((await send("PATCH", { sourceId: otherId })).status).toBe(400)
    expect(sqlOf(source.queries).some((q) => q.startsWith("update"))).toBe(
      false,
    )
    const upazila = mount("ADMIN", [], [[thirdId, null]], [])
    expect((await send("PATCH", { upazilaSlug: "pirganj" })).status).toBe(400)
    expect(upazila.queries.at(-1)?.query).toBe("rollback")
  })

  it("soft-archives with deletedBy recorded, audits, and returns 404 if already archived", async () => {
    const { queries } = mount("MODERATOR", [], [[sampleId]], [])
    const res = await send("DELETE")
    expect(res.status).toBe(200)
    expect(await res.json()).toMatchObject({
      data: { id: sampleId, archived: true },
    })
    const update = queries.find((q) =>
      q.query.startsWith('update "ambulance_services"'),
    )
    expect(update?.query).toContain('"deleted_at"')
    expect(update?.params).toEqual(
      expect.arrayContaining(["ARCHIVED", "fixture-actor"]),
    )
    expect(auditInserts(queries)[0]?.params).toEqual(
      expect.arrayContaining(["AMBULANCE_ARCHIVED"]),
    )

    const gone = mount("ADMIN", [], [])
    expect((await send("DELETE")).status).toBe(404)
    expect(gone.queries.at(-1)?.query).toBe("rollback")
  })
})
