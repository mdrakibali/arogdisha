import { describe, expect, it, vi } from "vitest"

import { app } from "../src/app"
import { createDatabaseConnection } from "../src/db"
import { resolveBetterAuthSession } from "../src/lib/auth/authenticated-session"
import {
  at,
  authSession,
  bearer,
  expectNoInternalFields,
  fixtureFor,
  otherId,
  sampleId,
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

const get = (path: string) => app.request(path, { headers: bearer }, testEnv)

const doctorRow = [
  sampleId,
  "dr-a-doctor",
  "ডা. এ",
  "MBBS",
  "A-1",
  "Sadar Hospital",
  null,
  null,
  "DRAFT",
  "PENDING",
  3,
  at,
  at,
]
const chamberRow = [
  otherId,
  sampleId,
  null,
  null,
  "Main chamber",
  thirdId,
  "sadar",
  "সদর",
  "Main road",
  "01700000000",
  "500.00",
  true,
  true,
  null,
  null,
  2,
  at,
  at,
]
const facilityRow = [
  sampleId,
  "city-clinic",
  "clinic_diagnostic",
  "City Clinic",
  thirdId,
  "sadar",
  "সদর",
  "01700000000",
  null,
  null,
  null,
  "9-5",
  null,
  null,
  null,
  "L-1",
  false,
  "DRAFT",
  "PENDING",
  null,
  null,
  4,
  at,
  at,
]

describe("GET /api/v1/admin/doctors/{id}", () => {
  it("rejects anonymous callers with 401", async () => {
    const res = await app.request(`/api/v1/admin/doctors/${sampleId}`)
    expect(res.status).toBe(401)
  })

  it.each(["USER", "VERIFIER"] as const)("denies %s with 403", async (role) => {
    mount(role)
    expect((await get(`/api/v1/admin/doctors/${sampleId}`)).status).toBe(403)
  })

  it("rejects malformed ids with 400", async () => {
    mount("ADMIN")
    expect((await get("/api/v1/admin/doctors/not-a-uuid")).status).toBe(400)
  })

  it("returns 404 when the doctor is missing or soft-deleted", async () => {
    const { queries } = mount("MODERATOR", [])
    const res = await get(`/api/v1/admin/doctors/${sampleId}`)
    expect(res.status).toBe(404)
    expect(queries[0]?.query).toContain('"doctors"."deleted_at" is null')
  })

  it("returns a DRAFT doctor with specialties, chambers and slots, without internal fields", async () => {
    mount(
      "MODERATOR",
      [doctorRow],
      [[sampleId, otherId, "cardiology", "হৃদরোগ"]],
      [chamberRow],
      [[thirdId, otherId, "SAT", "09:00:00", "12:00:00", true]],
    )
    const res = await get(`/api/v1/admin/doctors/${sampleId}`)
    expect(res.status).toBe(200)
    const { data } = (await res.json()) as { data: Record<string, unknown> }
    expect(data).toMatchObject({
      id: sampleId,
      publicationStatus: "DRAFT",
      version: 3,
      activeChamberCount: 1,
      specialties: [{ id: otherId, slug: "cardiology", name: "হৃদরোগ" }],
      chambers: [
        {
          id: otherId,
          upazilaSlug: "sadar",
          address: "Main road",
          visitFeeBdt: "500.00",
          slots: [{ weekday: "SAT", startTimeDhaka: "09:00:00" }],
        },
      ],
    })
    expectNoInternalFields(data)
  })
})

describe("GET /api/v1/admin/facilities/{id}", () => {
  it("rejects anonymous callers with 401", async () => {
    expect(
      (await app.request(`/api/v1/admin/facilities/${sampleId}`)).status,
    ).toBe(401)
  })

  it.each(["USER", "VERIFIER"] as const)("denies %s with 403", async (role) => {
    mount(role)
    expect((await get(`/api/v1/admin/facilities/${sampleId}`)).status).toBe(403)
  })

  it("rejects malformed ids with 400 and returns 404 for missing rows", async () => {
    mount("ADMIN")
    expect((await get("/api/v1/admin/facilities/nope")).status).toBe(400)
    mount("ADMIN", [])
    expect((await get(`/api/v1/admin/facilities/${sampleId}`)).status).toBe(404)
  })

  it("returns facility, location and services without soft-delete bookkeeping", async () => {
    mount(
      "MODERATOR",
      [
        [
          ...facilityRow,
          otherId,
          "Main road",
          "26.030500",
          "88.475800",
          "https://maps.example.test/x",
        ],
      ],
      [[otherId, "icu", "আইসিইউ"]],
    )
    const res = await get(`/api/v1/admin/facilities/${sampleId}`)
    expect(res.status).toBe(200)
    const { data } = (await res.json()) as { data: Record<string, unknown> }
    expect(data).toMatchObject({
      id: sampleId,
      upazilaSlug: "sadar",
      publicationStatus: "DRAFT",
      location: {
        address: "Main road",
        latitude: "26.030500",
        longitude: "88.475800",
        googleMapsUrl: "https://maps.example.test/x",
      },
      services: [{ serviceKey: "icu", label: "আইসিইউ" }],
    })
    expectNoInternalFields(data)
  })

  it("returns a null location when the facility has none", async () => {
    mount("ADMIN", [[...facilityRow, null, null, null, null, null]], [])
    const res = await get(`/api/v1/admin/facilities/${sampleId}`)
    const { data } = (await res.json()) as { data: Record<string, unknown> }
    expect(data.location).toBeNull()
    expect(data.services).toEqual([])
  })
})

describe("admin list filters", () => {
  it("rejects a page size above the 100 maximum before touching the database", async () => {
    const { queries } = mount("ADMIN")
    expect((await get("/api/v1/admin/doctors?limit=500")).status).toBe(400)
    expect(queries).toHaveLength(0)
  })

  it("applies list filters with a literal LIKE pattern", async () => {
    const { queries } = mount(
      "ADMIN",
      [[1]],
      [doctorRow],
      [[sampleId, otherId, "cardiology", "হৃদরোগ"]],
      [[sampleId, 2]],
    )
    const res = await get(
      `/api/v1/admin/doctors?q=${encodeURIComponent("50%_off")}&publicationStatus=DRAFT&specialtyId=${otherId}&limit=10`,
    )
    expect(res.status).toBe(200)
    const body = (await res.json()) as {
      data: Record<string, unknown>[]
      meta: { total: number; limit: number }
    }
    expect(body.meta).toMatchObject({ total: 1, limit: 10 })
    expect(body.data[0]).toMatchObject({ activeChamberCount: 2 })
    expectNoInternalFields(body.data)
    expect(queries[0]?.params).toContain("%50\\%\\_off%")
    expect(queries[0]?.params).toContain("DRAFT")
    expect(queries[0]?.query).toContain("ilike")
  })

  it("filters facilities by upazila, type and search text", async () => {
    const { queries } = mount("MODERATOR", [[1]], [facilityRow])
    const res = await get(
      "/api/v1/admin/facilities?facilityType=clinic_diagnostic&upazila=sadar&q=city&publicationStatus=DRAFT",
    )
    expect(res.status).toBe(200)
    const body = (await res.json()) as { data: Record<string, unknown>[] }
    expect(body.data[0]).toMatchObject({
      upazilaSlug: "sadar",
      name: "City Clinic",
    })
    expectNoInternalFields(body.data)
    expect(queries[1]?.params).toEqual(
      expect.arrayContaining(["clinic_diagnostic", "sadar", "%city%", "DRAFT"]),
    )
  })

  it("rejects an unknown upazila filter with 400", async () => {
    mount("ADMIN")
    expect((await get("/api/v1/admin/facilities?upazila=mars")).status).toBe(
      400,
    )
  })
})

describe("Admin catalog search", () => {
  const endpoint = "/api/v1/admin/specialties/search"

  it("requires authentication and the directory-specific permission", async () => {
    expect((await app.request(endpoint, {}, testEnv)).status).toBe(401)
    mount("USER")
    expect((await get(endpoint)).status).toBe(403)
  })

  it("validates paging before querying", async () => {
    const { queries } = mount("ADMIN")
    expect((await get(`${endpoint}?limit=101`)).status).toBe(400)
    expect(queries).toHaveLength(0)
  })

  it("paginates active matching rows and counts the same filtered records", async () => {
    const { queries } = mount(
      "ADMIN",
      [[sampleId, "synthetic", "Test_20%", null, null]],
      [[3]],
    )
    const response = await get(`${endpoint}?page=2&limit=1&q=20%25_`)
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({
      data: [{ id: sampleId, slug: "synthetic" }],
      meta: { page: 2, limit: 1, total: 3, totalPages: 3, hasMore: true },
    })
    expect(queries).toHaveLength(2)
    for (const query of queries) {
      expect(query.query).toContain('"specialties"."archived_at" is null')
      expect(query.params).toContain(String.raw`%20\%\_%`)
    }
  })
})
