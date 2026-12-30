import { describe, expect, it, vi } from "vitest"

import { createAdminClient } from "../src/admin"

const baseUrl = "https://api.example.test"
const recordId = "00000000-0000-4000-8000-000000000001"

function envelope(data: unknown, status = 200) {
  return Response.json(
    { success: true, message: "Synthetic result", data },
    { status },
  )
}

describe("admin governance client", () => {
  it("encodes user-list filters while preserving the paginated result contract", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      Response.json({
        success: true,
        message: "Synthetic result",
        data: [],
        meta: { page: 2, limit: 5, total: 6, totalPages: 2, hasMore: false },
      }),
    )
    const admin = createAdminClient({ baseUrl, fetcher })
    const result = await admin.getUsers(2, 5, {
      q: "নাম + test",
      role: "USER",
      status: "ACTIVE",
    })

    expect(fetcher).toHaveBeenCalledWith(
      `${baseUrl}/api/v1/admin/users?page=2&limit=5&q=${encodeURIComponent("নাম").replace(/%20/g, "+")}+%2B+test&role=USER&status=ACTIVE`,
      expect.objectContaining({ method: "GET", credentials: "include" }),
    )
    expect(result.meta.total).toBe(6)
  })
})

it("uses the scoped verification history and directory lookup contracts", async () => {
  const history = [
    {
      id: recordId,
      verificationStatus: "VERIFIED",
      reason: "Synthetic verification reason",
      createdAt: "2026-12-18T00:00:00.000Z",
    },
  ]
  const item = {
    id: recordId,
    name: "Synthetic Clinic",
    upazila: "sadar",
    facilityType: "clinic_diagnostic",
  }
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(envelope(history))
    .mockResolvedValueOnce(envelope([item]))
  const admin = createAdminClient({ baseUrl, fetcher })

  await expect(
    admin.getVerificationHistory("doctor_chamber", recordId),
  ).resolves.toMatchObject({ data: history })
  await expect(
    admin.lookupPriceFacilities({ q: "Synthetic Clinic", upazila: "sadar" }),
  ).resolves.toMatchObject({ data: [item] })
  expect(fetcher).toHaveBeenNthCalledWith(
    1,
    `${baseUrl}/api/v1/admin/verification/doctor_chamber/${recordId}/history`,
    expect.objectContaining({ method: "GET" }),
  )
  expect(fetcher).toHaveBeenNthCalledWith(
    2,
    `${baseUrl}/api/v1/admin/lookups/facilities?q=Synthetic+Clinic&upazila=sadar`,
    expect.objectContaining({ method: "GET" }),
  )
})
