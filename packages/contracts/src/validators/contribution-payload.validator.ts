import { z } from "zod"

import {
  AdminAmbulanceInputSchema,
  AdminChamberInputSchema,
  AdminDoctorInputSchema,
  AdminEmergencyContactInputSchema,
  AdminFacilityInputSchema,
} from "./admin-directory.validator"

const doctor = AdminDoctorInputSchema.pick({
  fullName: true,
  degrees: true,
  bmdcRegistration: true,
  workplace: true,
})
const facilityFields = AdminFacilityInputSchema.pick({
  name: true,
  phonePrimary: true,
  phoneSecondary: true,
  email: true,
  overview: true,
  openingHours: true,
  dghsCode: true,
  licenseNo: true,
})
const facility = facilityFields
  .extend({
    upazilaSlug: AdminFacilityInputSchema.shape.upazilaSlug,
    address: AdminFacilityInputSchema.shape.address,
    googleMapsUrl: AdminFacilityInputSchema.shape.googleMapsUrl,
  })
  .refine((input) => !input.googleMapsUrl || Boolean(input.address), {
    path: ["address"],
    message: "মানচিত্রের লিংকের সাথে ঠিকানা প্রদান করুন।",
  })
const ambulance = AdminAmbulanceInputSchema.omit({
  publicationStatus: true,
  sourceId: true,
})

export const NewContributionPayloadSchemas = {
  doctor,
  clinic: facility,
  blood_bank: facility,
  pharmacy: facility,
  ambulance,
}

const fee = z.union([z.string(), z.number()])
  .transform(String)
  .pipe(z.string().regex(/^\d{1,10}(\.\d{1,2})?$/))
  .nullable()

export const CorrectionPayloadSchemas = {
  doctor: doctor.partial(),
  clinic_diagnostic: facilityFields.partial(),
  blood_bank: facilityFields.partial(),
  pharmacy: facilityFields.partial(),
  hospital: facilityFields.partial(),
  ambulance: ambulance.omit({ upazilaSlug: true, address: true }).partial(),
  emergency_contact: AdminEmergencyContactInputSchema.pick({
    title: true,
    phone: true,
  }).partial(),
  doctor_chamber: AdminChamberInputSchema.pick({
    chamberName: true,
    serialPhone: true,
  }).extend({ visitFeeBdt: fee.optional() }).partial(),
  blood_bank_service: z.strictObject({ serviceFeeBdt: fee }),
  hospital_fee: z.strictObject({ feeBdt: fee }),
  test_price: z.strictObject({
    priceBdt: z
      .union([z.string(), z.number()])
      .transform(String)
      .pipe(z.string().regex(/^\d{1,10}(\.\d{1,2})?$/))
      .nullable(),
  }),
}
