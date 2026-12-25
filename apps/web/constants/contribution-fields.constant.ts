import type { CONTRIBUTION_FIELD_LABELS } from "@arogdisha/contracts"

const facilityFields = [
  "name",
  "upazilaSlug",
  "address",
  "phonePrimary",
  "phoneSecondary",
  "email",
  "openingHours",
  "licenseNo",
  "dghsCode",
  "overview",
  "googleMapsUrl",
] as const

export const newContributionFields = {
  doctor: [
    "fullName",
    "degrees",
    "specialtyIds",
    "bmdcRegistration",
    "workplace",
  ],
  clinic: facilityFields,
  blood_bank: facilityFields,
  pharmacy: facilityFields,
  ambulance: [
    "name",
    "upazilaSlug",
    "address",
    "phonePrimary",
    "phoneSecondary",
    "vehicleType",
    "coverageArea",
    "publishedFareBdt",
  ],
} as const

export const correctionFields = {
  doctor: ["fullName", "degrees", "bmdcRegistration", "workplace"],
  clinic_diagnostic: facilityFields.filter((field) => field !== "upazilaSlug"),
  hospital: facilityFields.filter((field) => field !== "upazilaSlug"),
  blood_bank: facilityFields.filter((field) => field !== "upazilaSlug"),
  pharmacy: facilityFields.filter((field) => field !== "upazilaSlug"),
  ambulance: newContributionFields.ambulance.filter(
    (field) => field !== "upazilaSlug",
  ),
  doctor_chamber: ["chamberName", "serialPhone", "address", "visitFeeBdt"],
  test_price: ["priceBdt"],
  hospital_fee: ["feeBdt"],
  blood_bank_service: ["serviceFeeBdt"],
  emergency_contact: ["title", "phone"],
} as const

export type ContributionField = keyof typeof CONTRIBUTION_FIELD_LABELS
export type NewContributionCategory = keyof typeof newContributionFields
