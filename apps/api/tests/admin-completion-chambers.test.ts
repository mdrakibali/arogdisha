import { describe, expect, it, vi } from "vitest"

import { app } from "../src/app"
import { createDatabaseConnection } from "../src/db"
import { resolveBetterAuthSession } from "../src/lib/auth/authenticated-session"
import { assertNoOverlappingSlots } from "../src/modules/admin/directory/admin-chamber-rules"
import {
  at,
  auditInserts,
  authSession,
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

const chamberId = otherId
const url = `/api/v1/admin/chambers/${chamberId}`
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
const slot = (
  weekday: string,
  startTimeDhaka: string,
  endTimeDhaka: string,
) => ({
  weekday,
  startTimeDhaka,
  endTimeDhaka,
})
const chamberRow = [
  chamberId,
  sampleId,
  null,
  null,
  "Main chamber",
  thirdId,
  "sadar",
  "সদর",
  "Main road",
  null,
  "500.00",
  true,
  true,
  null,
  null,
  3,
  at,
  at,
]

describe("chamber schedule rules", () => {
  it("rejects overlapping active slots on the same weekday only", () => {
    expect(() =>
      assertNoOverlappingSlots([
        slot("SAT", "09:00", "12:00"),
        slot("SAT", "11:00", "13:00"),
      ]),
    ).toThrow(expect.objectContaining({ statusCode: 400 }))
    expect(() =>
      assertNoOverlappingSlots([
        slot("SAT", "09:00", "12:00"),
        slot("SAT", "12:00:00", "13:00"),
      ]),
    ).not.toThrow()
    expect(() =>
      assertNoOverlappingSlots([
        slot("SAT", "09:00", "12:00"),
        slot("SUN", "09:00", "12:00"),
      ]),
    ).not.toThrow()
    expect(() =>
      assertNoOverlappingSlots([
        slot("SAT", "09:00", "12:00"),
        { ...slot("SAT", "10:00", "11:00"), isActive: false },
      ]),
    ).not.toThrow()
  })
})

describe("PATCH/DELETE /api/v1/admin/chambers/{id}", () => {
  it("rejects anonymous callers with 401", async () => {
    for (const method of ["PATCH", "DELETE"]) {
      expect((await app.request(url, { method })).status).toBe(401)
    }
  })

  it.each(["USER", "VERIFIER"] as const)("denies %s with 403", async (role) => {
    mount(role)
    expect((await send("PATCH", { chamberName: "Renamed" })).status).toBe(403)
    mount(role)
    expect((await send("DELETE")).status).toBe(403)
  })

  it("rejects invalid ids, empty or unknown bodies and bad slot ranges with 400", async () => {
    mount("ADMIN")
    expect(
      (
        await send(
          "PATCH",
          { chamberName: "Renamed" },
          "/api/v1/admin/chambers/x",
        )
      ).status,
    ).toBe(400)
    mount("ADMIN")
    expect((await send("PATCH", {})).status).toBe(400)
    mount("ADMIN")
    expect((await send("PATCH", { doctorId: sampleId })).status).toBe(400)
    mount("ADMIN")
    expect(
      (await send("PATCH", { slots: [slot("SAT", "12:00", "09:00")] })).status,
    ).toBe(400)
    mount("ADMIN")
    expect(
      (await send("DELETE", undefined, "/api/v1/admin/chambers/x")).status,
    ).toBe(400)
  })

  it("rejects overlapping replacement slots with 400 before any query", async () => {
    const { queries } = mount("ADMIN")
    const res = await send("PATCH", {
      slots: [slot("MON", "09:00", "12:00"), slot("MON", "10:00", "11:00")],
    })
    expect(res.status).toBe(400)
    expect(queries).toHaveLength(0)
  })

  it("returns 404 when the chamber or its doctor is missing or deleted", async () => {
    const { queries } = mount("ADMIN", [], [])
    expect((await send("PATCH", { chamberName: "Renamed" })).status).toBe(404)
    expect(queries[1]?.query).toContain('"doctors"."deleted_at" is null')
    expect(queries.at(-1)?.query).toBe("rollback")
  })

  it("updates fields, replaces slots atomically, demotes the previous primary and audits", async () => {
    const { queries } = mount(
      "MODERATOR",
      [],
      [[sampleId]],
      [[sampleId]],
      [[thirdId, null, null]],
      [],
      [],
      [],
      [],
      [],
      [chamberRow],
      [["slot-1", chamberId, "SAT", "09:00:00", "12:00:00", true]],
    )
    const res = await send("PATCH", {
      chamberName: "Main chamber",
      isPrimary: true,
      slots: [slot("SAT", "09:00", "12:00")],
    })
    expect(res.status).toBe(200)
    const { data } = (await res.json()) as { data: Record<string, unknown> }
    expect(data).toMatchObject({
      id: chamberId,
      version: 3,
      slots: [{ weekday: "SAT" }],
    })
    expectNoInternalFields(data)
    expect(sqlOf(queries)).toEqual([
      "begin",
      expect.stringContaining('from "doctor_chambers" inner join "doctors"'),
      expect.stringMatching(/from "doctors".*for update/),
      expect.stringMatching(/from "doctor_chambers".*for update/),
      expect.stringMatching(/^update "doctor_chambers" set .*"chamber_name"/),
      expect.stringMatching(/^update "doctor_chambers" set "is_primary" = \$1/),
      expect.stringMatching(/^delete from "doctor_chamber_slots"/),
      expect.stringMatching(/^insert into "doctor_chamber_slots"/),
      expect.stringMatching(/^insert into "audit_events"/),
      expect.stringContaining('from "doctor_chambers"'),
      expect.stringContaining('from "doctor_chamber_slots"'),
      "commit",
    ])
    expect(auditInserts(queries)[0]?.params).toEqual(
      expect.arrayContaining(["CHAMBER_UPDATED", "doctor_chamber", chamberId]),
    )
  })

  it("rejects a source that does not exist with 400 and rolls back", async () => {
    const { queries } = mount(
      "ADMIN",
      [],
      [[sampleId]],
      [[sampleId]],
      [[thirdId, null, null]],
      [],
    )
    expect((await send("PATCH", { sourceId: thirdId })).status).toBe(400)
    expect(queries.at(-1)?.query).toBe("rollback")
    expect(auditInserts(queries)).toHaveLength(0)
  })

  it("deactivates a chamber, clears primary, audits, and 404s for a missing one", async () => {
    const { queries } = mount("MODERATOR", [], [[chamberId]])
    const res = await send("DELETE")
    expect(res.status).toBe(200)
    expect(await res.json()).toMatchObject({
      data: { id: chamberId, deactivated: true },
    })
    const update = queries.find((q) =>
      q.query.startsWith('update "doctor_chambers"'),
    )
    expect(update?.params).toEqual(expect.arrayContaining([false]))
    expect(auditInserts(queries)[0]?.params).toEqual(
      expect.arrayContaining(["CHAMBER_DEACTIVATED"]),
    )
    const gone = mount("ADMIN", [], [])
    expect((await send("DELETE")).status).toBe(404)
    expect(gone.queries.at(-1)?.query).toBe("rollback")
  })
})

describe("POST /api/v1/admin/chambers integrity", () => {
  const body = {
    doctorId: sampleId,
    chamberName: "Main chamber",
    upazilaSlug: "sadar",
    isPrimary: true,
    slots: [slot("SAT", "09:00", "12:00")],
  }
  const created = [
    chamberId,
    sampleId,
    null,
    "Main chamber",
    thirdId,
    null,
    null,
    null,
    true,
    true,
    null,
    null,
    1,
    at,
    at,
  ]

  it("rejects overlapping slots with 400 without opening a transaction", async () => {
    const { queries } = mount("ADMIN")
    const res = await send(
      "POST",
      {
        ...body,
        slots: [slot("SAT", "09:00", "12:00"), slot("SAT", "11:00", "13:00")],
      },
      "/api/v1/admin/chambers",
    )
    expect(res.status).toBe(400)
    expect(queries).toHaveLength(0)
  })

  it("demotes other primary chambers of the doctor inside the creation transaction", async () => {
    const { queries } = mount("ADMIN", [], [[thirdId]], [[sampleId]], [created])
    const res = await send("POST", body, "/api/v1/admin/chambers")
    expect(res.status).toBe(201)
    const statements = sqlOf(queries)
    const insert = statements.findIndex((q) =>
      q.startsWith('insert into "doctor_chambers"'),
    )
    const demote = statements.findIndex((q) =>
      q.startsWith('update "doctor_chambers" set "is_primary"'),
    )
    expect(demote).toBeGreaterThan(insert)
    expect(
      statements.findIndex((q) =>
        q.startsWith('insert into "doctor_chamber_slots"'),
      ),
    ).toBeGreaterThan(demote)
    expect(statements.at(-1)).toBe("commit")
  })
})
