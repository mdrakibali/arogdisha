import {
  AdminAmbulanceInputSchema,
  AdminFacilityInputSchema,
  type AdminFacilityDetail,
} from "@arogdisha/contracts"

import {
  formAmount,
  formPhone,
  formText,
  optionalFormText,
} from "@/lib/form-values"
import { sourceNoteSchema } from "@/validators/admin.validator"

export type FacilityFormKind = AdminFacilityDetail["facilityType"] | "ambulance"

const ambulanceFormSchema = AdminAmbulanceInputSchema.extend({
  notes: sourceNoteSchema,
})

const facilityFormSchema = AdminFacilityInputSchema.extend({
  notes: sourceNoteSchema,
}).refine(({ address, googleMapsUrl }) => address || !googleMapsUrl, {
  path: ["address"],
  message: "Google Maps লিংক দিলে ঠিকানাও লিখুন।",
})

/** Only the name and upazila are needed. Every other empty field becomes null. */
export function parseFacilityForm(kind: FacilityFormKind, form: FormData) {
  const common = {
    name: formText(form, "name"),
    upazilaSlug: formText(form, "upazilaSlug"),
    address: optionalFormText(form, "address"),
    phonePrimary: formPhone(form, "phonePrimary"),
    phoneSecondary: formPhone(form, "phoneSecondary"),
    publicationStatus: formText(form, "publicationStatus") || "DRAFT",
    notes: formText(form, "notes"),
  }
  if (kind === "ambulance")
    return ambulanceFormSchema.parse({
      ...common,
      vehicleType: optionalFormText(form, "vehicleType"),
      coverageArea: optionalFormText(form, "coverageArea"),
      publishedFareBdt: formAmount(form, "publishedFareBdt"),
    })
  return facilityFormSchema.parse({
    ...common,
    facilityType: kind,
    googleMapsUrl: optionalFormText(form, "googleMapsUrl"),
    email: optionalFormText(form, "email"),
    overview: optionalFormText(form, "overview"),
    openingHours: optionalFormText(form, "openingHours"),
    // Only the code on screen is sent, so the other one keeps its value.
    ...(kind === "pharmacy"
      ? { licenseNo: optionalFormText(form, "licenseNo") }
      : { dghsCode: optionalFormText(form, "dghsCode") }),
  })
}
