import { describe, expect, it } from "vitest"

import { CorrectionPayloadSchemas, NewContributionPayloadSchemas } from "../src"

const facilityId = "3f0c2a52-5a53-4b7e-9a55-1c2f4a3b5d6e"

describe("contribution payloads", () => {
  it("stores a missing fee and schedule as unknown, not as zero", () => {
    const doctor = NewContributionPayloadSchemas.doctor.parse({
      fullName: "ডা. পরীক্ষা",
      degrees: "এমবিবিএস",
      chambers: [{ facilityId }],
    })
    expect(doctor.chambers).toEqual([
      { facilityId, visitFeeBdt: null, slots: [] },
    ])
    const bank = NewContributionPayloadSchemas.blood_bank.parse({
      name: "পরীক্ষা ব্লাড ব্যাংক",
      upazilaSlug: "haripur",
      services: [{ serviceName: "রক্তের গ্রুপ পরীক্ষা" }],
    })
    expect(bank.services?.[0]?.serviceFeeBdt).toBeNull()
  })

  it("accepts a correction of one optional field and a cleared one", () => {
    const { clinic_diagnostic: clinic } = CorrectionPayloadSchemas
    expect(clinic.safeParse({ openingHours: "সকাল ৯টা" }).success).toBe(true)
    expect(clinic.safeParse({ email: null, licenseNo: null }).success).toBe(
      true,
    )
    expect(clinic.safeParse({ name: null }).success).toBe(false)
  })
})
