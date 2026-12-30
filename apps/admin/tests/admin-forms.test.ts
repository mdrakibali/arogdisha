import { describe, expect, it } from "vitest"
import { ZodError } from "zod"

import { fieldErrors, nestedError } from "../lib/form-errors"
import { parseAmount } from "../lib/form-values"
import {
  parseCatalogForm,
  parseContributionForm,
  parseEmergencyForm,
  parsePriceForm,
  parseReviewForm,
  parseVerificationForm,
} from "../validators/admin.validator"
import {
  parseChamberForm,
  parseDoctorForm,
} from "../validators/doctor-form.validator"
import { parseFacilityForm } from "../validators/facility-form.validator"
import {
  parseDepartmentsForm,
  parseFeesForm,
  parseVisitorStepsForm,
} from "../validators/hospital-form.validator"
import { serviceRowSchema } from "../validators/service-row.validator"

const FACILITY_ID = "0b9f8a52-3c1e-4d52-9a57-6d0c5b9a1f10"
const TEST_ID = "5d0a6d6e-7f43-4d0c-8a55-1c2b3d4e5f60"

function formData(fields: Record<string, string | string[]>) {
  const form = new FormData()
  for (const [name, value] of Object.entries(fields))
    for (const item of [value].flat()) form.append(name, item)
  return form
}

function errorsOf(parse: () => unknown) {
  try {
    parse()
  } catch (error) {
    if (error instanceof ZodError) return fieldErrors(error)
    throw error
  }
  return {}
}

describe("records with missing optional data", () => {
  it("saves a facility whose optional fields are all empty as null", () => {
    const form = formData({
      name: "ডেমো ক্লিনিক",
      upazilaSlug: "sadar",
      address: "",
      phonePrimary: "",
      phoneSecondary: "",
      email: "",
      openingHours: "",
      googleMapsUrl: "",
      overview: " ",
      dghsCode: "",
      notes: "",
    })
    expect(parseFacilityForm("clinic_diagnostic", form)).toEqual({
      facilityType: "clinic_diagnostic",
      name: "ডেমো ক্লিনিক",
      upazilaSlug: "sadar",
      address: null,
      phonePrimary: null,
      phoneSecondary: null,
      email: null,
      openingHours: null,
      googleMapsUrl: null,
      overview: null,
      dghsCode: null,
      publicationStatus: "DRAFT",
      notes: "",
    })
    expect(parseFacilityForm("ambulance", form)).toMatchObject({
      vehicleType: null,
      coverageArea: null,
      publishedFareBdt: null,
    })
  })

  it("sends only the code that the form shows", () => {
    const form = formData({ name: "ডেমো", upazilaSlug: "sadar" })
    expect(parseFacilityForm("pharmacy", form)).not.toHaveProperty("dghsCode")
    expect(parseFacilityForm("blood_bank", form)).not.toHaveProperty(
      "licenseNo",
    )
  })

  it("saves a doctor and a chamber without optional details", () => {
    expect(
      parseDoctorForm(
        formData({ fullName: "ডেমো ডাক্তার", degrees: "এমবিবিএস", rowId: "a" }),
      ),
    ).toEqual({
      fullName: "ডেমো ডাক্তার",
      degrees: "এমবিবিএস",
      bmdcRegistration: null,
      workplace: null,
      specialtyId: null,
      sourceUrl: null,
      chambers: [],
    })
    expect(
      parseChamberForm(
        formData({ chamberName: "ডেমো চেম্বার", upazilaSlug: "pirganj" }),
      ),
    ).toMatchObject({ serialPhone: null, visitFeeBdt: null, facilityId: null })
  })

  it("saves catalog items and hospital rows without optional details", () => {
    expect(
      parseCatalogForm("specialty", formData({ name: "মেডিসিন" })).body,
    ).toEqual({ name: "মেডিসিন", iconName: null, description: null })
    expect(
      parseDepartmentsForm(formData({ rowId: "x", "x.name": "জরুরি" }), 1)
        .departments,
    ).toEqual([
      { name: "জরুরি", floorOrBuilding: null, opdHours: null, sortOrder: 0 },
    ])
    expect(
      parseFeesForm(formData({ rowId: "x", "x.serviceName": "টিকিট" }), 1, [])
        .fees,
    ).toEqual([
      {
        serviceName: "টিকিট",
        feeBdt: null,
        counterLocation: null,
        sourceId: null,
      },
    ])
  })

  it("keeps a missing amount null and reads Bangla digits", () => {
    expect(parseAmount("")).toBeNull()
    expect(parseAmount("১,২০০ ৳")).toBe("1200")
    expect(serviceRowSchema.parse({ name: "ক্রস ম্যাচ", fee: "" }).fee).toBe("")
    expect(serviceRowSchema.safeParse({ name: "ক", fee: "অনেক" }).success).toBe(
      false,
    )
  })
})

describe("fields that stay required", () => {
  it("names each missing field with a Bangla message", () => {
    const errors = errorsOf(() => parseFacilityForm("hospital", formData({})))
    expect(Object.keys(errors).sort()).toEqual(["name", "upazilaSlug"])
    expect(errors.name).toBe("প্রতিষ্ঠানের নাম লিখুন।")
    expect(
      Object.keys(errorsOf(() => parseEmergencyForm(formData({}), true))),
    ).toEqual(["title", "phone", "category"])
  })

  it("asks for an address only when a map link is given", () => {
    const form = formData({
      name: "ডেমো ক্লিনিক",
      upazilaSlug: "sadar",
      googleMapsUrl: "https://maps.app.goo.gl/abc",
    })
    expect(errorsOf(() => parseFacilityForm("hospital", form))).toHaveProperty(
      "address",
    )
  })

  it("needs a price source but not an amount", () => {
    const fields = { facilityId: FACILITY_ID, testId: TEST_ID, priceBdt: "" }
    expect(parsePriceForm(formData(fields), true).priceBdt).toBeNull()
    expect(errorsOf(() => parsePriceForm(formData(fields), false))).toEqual({
      notes: "এই মূল্য কোথা থেকে জানলেন, লিখুন।",
    })
    expect(
      errorsOf(() =>
        parsePriceForm(
          formData({ ...fields, effectiveDate: "2026-12-01" }),
          true,
        ),
      ),
    ).toHaveProperty("notes")
  })

  it("does not let a note or a prefix stand in for the reason", () => {
    const evidence = formData({ reason: "", evidenceNotes: "ফোনে মিলেছে" })
    expect(errorsOf(() => parseVerificationForm(evidence))).toHaveProperty(
      "reason",
    )
    expect(
      errorsOf(() => parseReviewForm(formData({ reason: " " }), "changes")),
    ).toHaveProperty("reason")
    expect(
      errorsOf(() => parseContributionForm(formData({ notes: "ফোনে জানা" }))),
    ).toHaveProperty("reason")
  })

  it("never publishes the original review when the edited text is empty", () => {
    const form = formData({ reason: "ঠিক আছে", redactedComment: "" })
    expect(errorsOf(() => parseReviewForm(form, "approve"))).toHaveProperty(
      "redactedComment",
    )
    expect(errorsOf(() => parseReviewForm(form, "reject"))).toEqual({})
  })
})

describe("errors in repeated rows", () => {
  it("point at the row id, also after an empty chamber is skipped", () => {
    const errors = errorsOf(() =>
      parseDoctorForm(
        formData({
          rowId: ["first", "second"],
          "second.serialPhone": "০১৭১২৩৪৫৬৭৮",
          "second.slots": JSON.stringify([
            { weekday: "", startTimeDhaka: "16:00", endTimeDhaka: "20:00" },
          ]),
        }),
      ),
    )
    expect(errors).toHaveProperty("fullName")
    expect(errors["second.chamberName"]).toBe("চেম্বারের নাম লিখুন।")
    expect(nestedError(errors, "second.slots")).toBe(
      "সময় দিলে অন্তত একটি দিন বাছুন।",
    )
    expect(nestedError(errors, "first.slots")).toBeUndefined()
  })

  it("marks the repeated visitor step number", () => {
    const step = { stepNumber: "১", title: "টিকিট", description: "টিকিট নিন" }
    const fields = Object.fromEntries(
      ["a", "b"].flatMap((id) =>
        Object.entries(step).map(([name, value]) => [`${id}.${name}`, value]),
      ),
    )
    const form = formData({ rowId: ["a", "b"], ...fields })
    expect(
      Object.keys(errorsOf(() => parseVisitorStepsForm(form, 1, []))),
    ).toEqual(["b.stepNumber"])
  })
})
