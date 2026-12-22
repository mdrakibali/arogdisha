import { describe, expect, it } from "vitest"

import { app } from "../src/app"

const expected: Record<string, string[]> = {
  "/api/v1/admin/doctors": ["get", "post"],
  "/api/v1/admin/doctors/{id}": ["get", "patch", "delete"],
  "/api/v1/admin/facilities": ["get", "post"],
  "/api/v1/admin/facilities/{id}": ["get", "patch", "delete"],
  "/api/v1/admin/facilities/{id}/hospital-sections": ["get", "patch"],
  "/api/v1/admin/verification": ["get", "post"],
  "/api/v1/admin/verification/{entityType}/{id}/history": ["get"],
  "/api/v1/admin/sources": ["get", "post"],
  "/api/v1/admin/ambulances": ["get", "post"],
  "/api/v1/admin/ambulances/{id}": ["get", "patch", "delete"],
  "/api/v1/admin/chambers": ["post"],
  "/api/v1/admin/chambers/{id}": ["patch", "delete"],
  "/api/v1/admin/specialties": ["get", "post"],
  "/api/v1/admin/specialties/search": ["get"],
  "/api/v1/admin/tests/search": ["get"],
  "/api/v1/admin/specialties/{id}": ["get", "patch", "delete"],
  "/api/v1/admin/tests": ["get", "post"],
  "/api/v1/admin/tests/{id}": ["get", "patch", "delete"],
  "/api/v1/admin/test-prices": ["get", "post"],
  "/api/v1/admin/test-prices/{id}": ["get", "delete"],
  "/api/v1/admin/test-prices/{id}/history": ["get"],
  "/api/v1/admin/facilities/{id}/blood-bank-services": ["get", "patch"],
  "/api/v1/admin/facilities/{id}/services": ["patch"],
  "/api/v1/admin/emergency": ["get", "post"],
  "/api/v1/admin/emergency/{id}": ["patch", "delete"],
  "/api/v1/admin/lookups/facilities": ["get"],
  "/api/v1/admin/audit-events": ["get"],
  "/api/v1/admin/dashboard": ["get"],
  "/api/v1/admin/users": ["get"],
  "/api/v1/admin/contributions": ["get"],
  "/api/v1/admin/contributions/{id}": ["get"],
  "/api/v1/admin/reviews": ["get"],
}

describe("admin directory completion OpenAPI surface", () => {
  it("documents every new admin read and mutation operation", async () => {
    const res = await app.request("/openapi.json")
    const spec = (await res.json()) as {
      paths: Record<string, Record<string, { operationId?: string }>>
    }
    for (const [path, methods] of Object.entries(expected)) {
      for (const method of methods) {
        expect(
          spec.paths[path]?.[method]?.operationId,
          `${method.toUpperCase()} ${path}`,
        ).toBeTruthy()
      }
    }
  })

  it("types the admin doctor and facility list responses (no untyped items)", async () => {
    const res = await app.request("/openapi.json")
    const spec = (await res.json()) as {
      paths: Record<string, Record<string, unknown>>
    }
    const fields = {
      "/api/v1/admin/doctors": "publicationStatus",
      "/api/v1/admin/facilities": "publicationStatus",
      "/api/v1/admin/facilities/{id}/hospital-sections": "visitorSteps",
      "/api/v1/admin/verification": "lastVerifiedAt",
      "/api/v1/admin/sources": "sourceType",
      "/api/v1/admin/test-prices/{id}": "archivedAt",
      "/api/v1/hospital/fees": "isStale",
      "/api/v1/doctors/{id}/chambers": "isStale",
      "/api/v1/clinics/{id}/chambers": "lastVerifiedAt",
    }
    for (const [path, field] of Object.entries(fields)) {
      const text = JSON.stringify(spec.paths[path]?.get)
      expect(text).toContain('"properties"')
      expect(text).toContain(field)
      expect(text).not.toContain("deletedBy")
    }
  })

  it("documents the filters exposed by the public typed client", async () => {
    const res = await app.request("/openapi.json")
    const spec = (await res.json()) as {
      paths: Record<string, { get?: { parameters?: { name: string }[] } }>
    }
    expect(spec.paths["/api/v1/hospital/doctors"]?.get?.parameters).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: "page" }),
        expect.objectContaining({ name: "limit" }),
      ]),
    )
    for (const route of ["prices", "facilities"])
      expect(
        spec.paths[`/api/v1/tests/{id}/${route}`]?.get?.parameters,
      ).toContainEqual(expect.objectContaining({ name: "facilityId" }))
  })
})
