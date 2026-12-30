import { describe, expect, it, vi } from "vitest"

import { createAdminClient } from "../src/admin"

const baseUrl = "https://api.example.test"
const id = "00000000-0000-4000-8000-000000000001"
const upazilaId = "00000000-0000-4000-8000-000000000003"
const now = "2026-12-18T00:00:00.000Z"

const chamber = {
  id,
  doctorId: id,
  facilityId: null,
  facilityName: null,
  chamberName: "Main chamber",
  upazilaId,
  upazilaSlug: "sadar",
  upazilaName: "সদর",
  address: null,
  serialPhone: null,
  visitFeeBdt: "500.00",
  isPrimary: true,
  isActive: true,
  sourceId: null,
  lastVerifiedAt: null,
  version: 2,
  createdAt: now,
  updatedAt: now,
  slots: [
    {
      id,
      weekday: "SAT",
      startTimeDhaka: "09:00:00",
      endTimeDhaka: "12:00:00",
      isActive: true,
    },
  ],
}
const doctor = {
  id,
  slug: "dr-a",
  fullName: "ডা. এ",
  degrees: "MBBS",
  bmdcRegistration: null,
  workplace: null,
  photoFileId: null,
  imageAlt: null,
  publicationStatus: "DRAFT",
  verificationStatus: "PENDING",
  version: 1,
  createdAt: now,
  updatedAt: now,
  specialties: [{ id, slug: "cardiology", name: "হৃদরোগ" }],
  activeChamberCount: 1,
}
const ambulance = {
  id,
  slug: "city-ambulance",
  name: "City Ambulance",
  upazilaId,
  upazilaSlug: "sadar",
  upazilaName: "সদর",
  address: null,
  phonePrimary: null,
  phoneSecondary: null,
  vehicleType: "ICU",
  coverageArea: null,
  publishedFareBdt: null,
  publicationStatus: "DRAFT",
  verificationStatus: "PENDING",
  sourceId: null,
  lastVerifiedAt: null,
  createdAt: now,
  updatedAt: now,
}

function envelope(data: unknown, meta?: unknown) {
  return Response.json({
    success: true,
    message: "Synthetic result",
    data,
    ...(meta ? { meta } : {}),
  })
}
const pageMeta = { page: 1, limit: 20, total: 1, totalPages: 1, hasMore: false }

describe("admin directory completion client", () => {
  it("encodes list filters, including a search term with LIKE metacharacters", async () => {
    const fetcher = vi.fn().mockResolvedValue(envelope([doctor], pageMeta))
    const admin = createAdminClient({ baseUrl, fetcher })
    const result = await admin.listDoctors({
      q: "50%_off",
      publicationStatus: "DRAFT",
      specialtyId: id,
    })
    expect(fetcher).toHaveBeenCalledWith(
      `${baseUrl}/api/v1/admin/doctors?page=1&limit=20&q=50%25_off&publicationStatus=DRAFT&specialtyId=${id}`,
      expect.objectContaining({ method: "GET" }),
    )
    expect(result.data[0]?.specialties[0]?.name).toBe("হৃদরোগ")
  })

  it("parses doctor detail with chambers and rejects leaked internal fields", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(envelope({ ...doctor, chambers: [chamber] }))
      .mockResolvedValueOnce(
        envelope({ ...doctor, chambers: [], deletedBy: "user-1" }),
      )
    const admin = createAdminClient({ baseUrl, fetcher })
    const ok = await admin.getDoctor(id)
    expect(ok.data.chambers[0]?.slots[0]?.weekday).toBe("SAT")
    await expect(admin.getDoctor(id)).rejects.toThrow()
  })

  it("calls the ambulance CRUD endpoints with the documented methods", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(envelope([ambulance], pageMeta))
      .mockResolvedValueOnce(envelope(ambulance))
      .mockResolvedValueOnce(envelope(ambulance))
      .mockResolvedValueOnce(envelope({ id, archived: true }))
    const admin = createAdminClient({ baseUrl, fetcher })
    await admin.listAmbulances({ upazila: "sadar", vehicleType: "ICU" })
    await admin.getAmbulance(id)
    await admin.updateAmbulance(id, { name: "City Ambulance" })
    const archived = await admin.archiveAmbulance(id)
    expect(archived.data).toEqual({ id, archived: true })
    expect(fetcher.mock.calls.map(([url, init]) => [init.method, url])).toEqual(
      [
        [
          "GET",
          `${baseUrl}/api/v1/admin/ambulances?page=1&limit=20&upazila=sadar&vehicleType=ICU`,
        ],
        ["GET", `${baseUrl}/api/v1/admin/ambulances/${id}`],
        ["PATCH", `${baseUrl}/api/v1/admin/ambulances/${id}`],
        ["DELETE", `${baseUrl}/api/v1/admin/ambulances/${id}`],
      ],
    )
  })

  it("updates and deactivates chambers", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(envelope(chamber))
      .mockResolvedValueOnce(envelope({ id, deactivated: true }))
    const admin = createAdminClient({ baseUrl, fetcher })
    const updated = await admin.updateChamber(id, {
      slots: [
        {
          weekday: "SAT",
          startTimeDhaka: "09:00",
          endTimeDhaka: "12:00",
          isActive: true,
        },
      ],
    })
    expect(updated.data.version).toBe(2)
    await expect(admin.deactivateChamber(id)).resolves.toMatchObject({
      data: { deactivated: true },
    })
    expect(fetcher.mock.calls[0]?.[1]).toMatchObject({ method: "PATCH" })
    expect(fetcher.mock.calls[1]?.[1]).toMatchObject({ method: "DELETE" })
  })

  it("reads and updates specialties and catalog tests", async () => {
    const specialty = {
      id,
      slug: "cardiology",
      name: "হৃদরোগ",
      iconName: null,
      description: null,
    }
    const test = {
      id,
      slug: "cbc",
      category: "blood",
      name: "CBC",
      shortName: null,
      keywords: null,
    }
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(envelope(specialty))
      .mockResolvedValueOnce(envelope(specialty))
      .mockResolvedValueOnce(envelope(test))
      .mockResolvedValueOnce(envelope(test))
    const admin = createAdminClient({ baseUrl, fetcher })
    await admin.getSpecialty(id)
    await admin.updateSpecialty(id, { name: "হৃদরোগ" })
    await admin.getMedicalTest(id)
    const updated = await admin.updateMedicalTest(id, { name: "CBC" })
    expect(updated.data.category).toBe("blood")
    expect(fetcher.mock.calls.map(([, init]) => init.method)).toEqual([
      "GET",
      "PATCH",
      "GET",
      "PATCH",
    ])
  })

  it("lists facilities and reads facility detail", async () => {
    const facility = {
      id,
      slug: "city-clinic",
      facilityType: "clinic_diagnostic",
      name: "City Clinic",
      upazilaId,
      upazilaSlug: "sadar",
      upazilaName: "সদর",
      phonePrimary: null,
      phoneSecondary: null,
      email: null,
      overview: null,
      openingHours: null,
      photoFileId: null,
      imageAlt: null,
      dghsCode: null,
      licenseNo: null,
      isPrimary: false,
      publicationStatus: "DRAFT",
      verificationStatus: "PENDING",
      sourceId: null,
      lastVerifiedAt: null,
      version: 1,
      createdAt: now,
      updatedAt: now,
    }
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(envelope([facility], pageMeta))
      .mockResolvedValueOnce(
        envelope({
          ...facility,
          location: {
            address: "Main road",
            latitude: null,
            longitude: null,
            googleMapsUrl: null,
          },
          services: [{ id, serviceKey: "icu", label: "আইসিইউ" }],
        }),
      )
    const admin = createAdminClient({ baseUrl, fetcher })
    await admin.listFacilities({
      facilityType: "clinic_diagnostic",
      upazila: "sadar",
    })
    const detail = await admin.getFacility(id)
    expect(detail.data.location?.address).toBe("Main road")
    expect(fetcher.mock.calls[0]?.[0]).toBe(
      `${baseUrl}/api/v1/admin/facilities?page=1&limit=20&facilityType=clinic_diagnostic&upazila=sadar`,
    )
  })
})

it("passes catalog search and pagination through the shared client", async () => {
  const fetcher = vi.fn().mockResolvedValue(
    envelope(
      [
        {
          id,
          slug: "synthetic",
          name: "Test specialty",
          description: null,
          iconName: null,
        },
      ],
      pageMeta,
    ),
  )
  const { data, meta } = await createAdminClient({
    baseUrl,
    fetcher,
  }).searchSpecialties({ q: "50%_" })
  expect(fetcher).toHaveBeenCalledWith(
    `${baseUrl}/api/v1/admin/specialties/search?page=1&limit=20&q=50%25_`,
    expect.objectContaining({ method: "GET" }),
  )
  expect(data[0]?.id).toBe(id)
  expect(meta).toEqual(pageMeta)
})
