import { describe, expect, it } from "vitest"

import { contributionInput } from "@/lib/contribution-input"

const facilityId = "3f0c2a52-5a53-4b7e-9a55-1c2f4a3b5d6e"
const doctor = (chamber: object) =>
  contributionInput("doctor", {
    fullName: "ডাঃ পরীক্ষা",
    degrees: "এমবিবিএস",
    sourceText: "চেম্বারের সাইনবোর্ড",
    chambers: JSON.stringify([
      { facilityId, visitFeeBdt: null, slots: [], ...chamber },
    ]),
  })
const slot = {
  weekday: "SAT",
  startTimeDhaka: "16:00",
  endTimeDhaka: "20:00",
  isActive: true,
}

describe("doctor contribution", () => {
  it("accepts a chamber whose schedule is not known", () => {
    expect(doctor({}).success).toBe(true)
  })

  it("reads Bengali digits in the phone number and the fee", () => {
    const result = doctor({ serialPhone: "০১৭১২৩৪৫৬৭৮", visitFeeBdt: "৮০০" })
    expect(result.data?.proposedPayload).toMatchObject({
      fullName: "ডাঃ পরীক্ষা",
      chambers: [{ serialPhone: "01712345678", visitFeeBdt: "800" }],
    })
  })

  it.each([
    ["a time without a day", { slots: [{ ...slot, weekday: "" }] }],
    ["a day without a time", { slots: [{ ...slot, startTimeDhaka: "" }] }],
    ["overlapping times", { slots: [slot, slot] }],
    ["no facility", { facilityId: "" }],
  ])("explains %s in Bengali", (_name, chamber) => {
    const result = doctor(chamber)
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toMatch(/^[\u0980-\u09ff]/)
  })
})
