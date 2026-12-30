import { describe, expect, it } from "vitest"

import {
  AdminChamberUpdateSchema,
  AdminDoctorUpdateSchema,
  AdminFacilityUpdateSchema,
  AdminHospitalSectionsUpdateSchema,
  AdminTestPriceUpsertSchema,
} from "../src/index"

describe("admin updates of records with missing optional data", () => {
  it("accepts null for every nullable column", () => {
    const results = [
      AdminFacilityUpdateSchema.safeParse({
        address: null,
        googleMapsUrl: null,
        phonePrimary: null,
        phoneSecondary: null,
        email: null,
        overview: null,
        openingHours: null,
        dghsCode: null,
        licenseNo: null,
        photoFileId: null,
        imageAlt: null,
        sourceId: null,
      }),
      AdminDoctorUpdateSchema.safeParse({
        bmdcRegistration: null,
        workplace: null,
        specialtyIds: [],
        sourceId: null,
      }),
      AdminChamberUpdateSchema.safeParse({
        facilityId: null,
        address: null,
        serialPhone: null,
        visitFeeBdt: null,
      }),
      AdminHospitalSectionsUpdateSchema.safeParse({
        expectedVersion: 1,
        fees: [
          {
            serviceName: "টিকিট",
            feeBdt: null,
            counterLocation: null,
            sourceId: null,
          },
        ],
      }),
    ]
    expect(results.map(({ success }) => success)).toEqual([
      true,
      true,
      true,
      true,
    ])
  })

  it("still rejects clearing a required name and a price without a source", () => {
    expect(AdminFacilityUpdateSchema.safeParse({ name: "" }).success).toBe(
      false,
    )
    expect(AdminDoctorUpdateSchema.safeParse({ degrees: null }).success).toBe(
      false,
    )
    const price = {
      facilityId: "0b9f8a52-3c1e-4d52-9a57-6d0c5b9a1f10",
      testId: "5d0a6d6e-7f43-4d0c-8a55-1c2b3d4e5f60",
      priceBdt: null,
    }
    expect(AdminTestPriceUpsertSchema.safeParse(price).success).toBe(false)
  })
})
