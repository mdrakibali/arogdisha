import { describe, expect, it } from "vitest"

import {
  changedFields,
  editedProposal,
  newRecordErrors,
  payloadErrors,
  sameSchedule,
  sourceErrors,
} from "@/actions/contribution-form"
import { correctionFields } from "@/constants/contribution-fields.constant"
import {
  ContributionSubmissionSchema,
  CorrectionPayloadSchemas,
} from "@arogdisha/contracts"

const fields = correctionFields.clinic_diagnostic
const published = {
  name: "পরীক্ষা ক্লিনিক",
  address: "বাসস্ট্যান্ডের পাশে",
  phonePrimary: "01712345678",
  overview: "প্রথম লাইন\nদ্বিতীয় লাইন",
}
const untouched = {
  ...Object.fromEntries(fields.map((field) => [field, ""])),
  ...published,
}
const clinic = CorrectionPayloadSchemas.clinic_diagnostic

describe("full correction", () => {
  it("sends nothing when nothing changed, although email and licence are empty", () => {
    expect(
      changedFields(
        fields,
        { ...untouched, overview: "প্রথম লাইন\r\nদ্বিতীয় লাইন " },
        published,
      ),
    ).toEqual({})
  })

  it("sends only the changed fields, and the contract accepts them", () => {
    const changes = changedFields(
      fields,
      { ...untouched, openingHours: "সকাল ৯টা থেকে রাত ৯টা", phonePrimary: "" },
      published,
    )
    expect(changes).toEqual({
      openingHours: "সকাল ৯টা থেকে রাত ৯টা",
      phonePrimary: null,
    })
    expect(
      ContributionSubmissionSchema.safeParse({
        category: "correction",
        targetEntityType: "clinic_diagnostic",
        targetEntityId: "3f0c2a52-5a53-4b7e-9a55-1c2f4a3b5d6e",
        sourceNote: "সাইনবোর্ড",
        proposedPayload: changes,
      }).success,
    ).toBe(true)
  })

  it("keeps the address with a new map link and asks for a missing one", () => {
    const googleMapsUrl = "https://maps.app.goo.gl/abc"
    expect(
      changedFields(fields, { ...untouched, googleMapsUrl }, published),
    ).toEqual({ googleMapsUrl, address: published.address })
    const noAddress = changedFields(["googleMapsUrl"], { googleMapsUrl }, {})
    expect(payloadErrors(clinic, noAddress, {})).toHaveProperty("address")
  })

  it("keeps the map point when only the address is corrected", () => {
    const googleMapsUrl = "https://www.google.com/maps?q=26.030500,88.475800"
    const stored = { ...published, googleMapsUrl }
    expect(
      changedFields(["address"], { address: "নতুন ঠিকানা" }, stored),
    ).toEqual({ address: "নতুন ঠিকানা", googleMapsUrl })
  })

  it("does not let a required name be cleared", () => {
    const changes = changedFields(fields, { ...untouched, name: "" }, published)
    expect(payloadErrors(clinic, changes, {})).toEqual({
      name: ["নাম লিখুন, অন্তত ২ অক্ষরের।"],
    })
  })

  it("reads the same amount in Bengali digits as unchanged, and empty as unknown", () => {
    const fee = { visitFeeBdt: "500.00" }
    expect(changedFields(["visitFeeBdt"], { visitFeeBdt: "৫০০" }, fee)).toEqual(
      {},
    )
    expect(changedFields(["visitFeeBdt"], { visitFeeBdt: "" }, fee)).toEqual({
      visitFeeBdt: null,
    })
    expect(changedFields(["visitFeeBdt"], { visitFeeBdt: "0" }, {})).toEqual({
      visitFeeBdt: "0",
    })
  })

  it("compares a schedule without seconds and order", () => {
    const slot = (weekday: string, seconds = "") => ({
      weekday,
      startTimeDhaka: `16:00${seconds}`,
      endTimeDhaka: `20:00${seconds}`,
      isActive: true,
    })
    const stored = [slot("SUN", ":00"), slot("SAT", ":00")]
    expect(sameSchedule([slot("SAT"), slot("SUN")], stored)).toBe(true)
    expect(sameSchedule([slot("SAT")], stored)).toBe(false)
  })
})

describe("new record", () => {
  const facility = { name: "পরীক্ষা ফার্মেসি", upazilaSlug: "haripur" }

  it("needs only a name, an upazila and an address or a phone", () => {
    expect(
      newRecordErrors("pharmacy", { ...facility, phonePrimary: "017" }, {}, {}),
    ).toEqual({})
    expect(
      newRecordErrors("pharmacy", { ...facility, address: "হরিপুর" }, {}, {}),
    ).toEqual({})
    expect(Object.keys(newRecordErrors("pharmacy", {}, {}, {})).sort()).toEqual(
      ["address", "name", "phonePrimary", "upazilaSlug"],
    )
  })

  it("needs a name, degrees and a specialty for a doctor", () => {
    expect(Object.keys(newRecordErrors("doctor", {}, {}, {})).sort()).toEqual([
      "degrees",
      "fullName",
      "specialtyIds",
    ])
  })

  it("names the row and the field of a wrong chamber", () => {
    const errors = newRecordErrors(
      "doctor",
      {
        fullName: "ডা. পরীক্ষা",
        degrees: "এমবিবিএস",
        specialtyIds: ["3f0c2a52-5a53-4b7e-9a55-1c2f4a3b5d6e"],
        chambers: [
          { facilityId: "3f0c2a52-5a53-4b7e-9a55-1c2f4a3b5d6e" },
          {
            facilityId: "",
            visitFeeBdt: "পাঁচশ",
            slots: [{ weekday: "", startTimeDhaka: "", endTimeDhaka: "" }],
          },
        ],
      },
      { chamberKeys: "first,second" },
      {},
    )
    expect(Object.keys(errors).sort()).toEqual([
      "chambers.second.facilityId",
      "chambers.second.time",
      "chambers.second.visitFeeBdt",
      "chambers.second.weekdays",
    ])
  })
})

describe("editing a waiting proposal", () => {
  it("keeps a cleared field cleared and drops an emptied one", () => {
    expect(
      editedProposal(
        { email: null, address: "পুরোনো", name: "আগের নাম" },
        ["email", "address", "name"],
        { email: "", address: " ", name: "নতুন নাম" },
      ),
    ).toEqual({ email: null, name: "নতুন নাম" })
  })

  it("keeps a single unknown price as null", () => {
    expect(
      editedProposal({ priceBdt: "300" }, ["priceBdt"], { priceBdt: "" }),
    ).toEqual({ priceBdt: null })
  })

  it("needs a source note", () => {
    expect(sourceErrors("sourceNote", "  ")).toHaveProperty("sourceNote")
    expect(sourceErrors("sourceNote", "সাইনবোর্ড")).toEqual({})
  })
})
