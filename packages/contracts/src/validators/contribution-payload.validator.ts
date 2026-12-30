import { z } from "zod"

import {
  AdminAmbulanceInputSchema,
  AdminChamberInputSchema,
  findOverlappingChamberSlotDay,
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

const fee = z
  .union([z.string(), z.number()])
  .transform(String)
  .pipe(z.string().regex(/^\d{1,10}(\.\d{1,2})?$/, "সঠিক টাকার পরিমাণ দিন।"))
  .nullable()

const evidence = z.string().trim().max(250).optional()

export const ContributionChamberSchema = AdminChamberInputSchema.pick({
  facilityId: true,
  serialPhone: true,
  slots: true,
})
  .extend({
    facilityId: z.uuid("চেম্বারটি কোন প্রতিষ্ঠানে, তা বাছুন।"),
    visitFeeBdt: fee.default(null),
    evidence,
  })
  .strict()
  .refine(
    (chamber) => !findOverlappingChamberSlotDay(chamber.slots),
    "একই দিনের দুটি সময় একে অন্যের সঙ্গে মিলে গেছে।",
  )

export const ContributionServiceSchema = z.strictObject({
  serviceName: z.string().trim().min(2).max(160),
  serviceFeeBdt: fee.default(null),
  unit: z.string().trim().max(60).optional(),
  evidence,
})

export const ContributionClinicServiceSchema = ContributionServiceSchema.extend(
  { testId: z.uuid().optional() },
).refine((row) => row.serviceFeeBdt === null || Boolean(row.testId), {
  message: "ফি দিতে হলে তালিকা থেকে পরীক্ষাটি বাছুন।",
  path: ["testId"],
})

const serviceRows = z.array(ContributionServiceSchema).max(20)
const clinicRows = z
  .array(ContributionClinicServiceSchema)
  .max(20)
  .refine((rows) => {
    const ids = rows.flatMap((row) => (row.testId ? [row.testId] : []))
    return new Set(ids).size === ids.length
  }, "একই পরীক্ষা একবারের বেশি দেওয়া যাবে না।")

export const NewContributionPayloadSchemas = {
  doctor: doctor.extend({
    specialtyIds: AdminDoctorInputSchema.shape.specialtyIds.optional(),
    chambers: z.array(ContributionChamberSchema).max(12).optional(),
  }),
  clinic: facility.safeExtend({ services: clinicRows.optional() }),
  blood_bank: facility.safeExtend({ services: serviceRows.optional() }),
  pharmacy: facility,
  ambulance,
}

const facilityCorrection = facilityFields
  .extend({
    address: AdminFacilityInputSchema.shape.address,
    googleMapsUrl: AdminFacilityInputSchema.shape.googleMapsUrl,
  })
  .partial()
  .refine((input) => !input.googleMapsUrl || Boolean(input.address), {
    path: ["address"],
    message: "মানচিত্রের লিংকের সাথে ঠিকানা প্রদান করুন।",
  })

export const CorrectionPayloadSchemas = {
  doctor: doctor.partial(),
  clinic_diagnostic: facilityCorrection,
  blood_bank: facilityCorrection,
  pharmacy: facilityCorrection,
  hospital: facilityCorrection,
  ambulance: ambulance.omit({ upazilaSlug: true }).partial(),
  emergency_contact: AdminEmergencyContactInputSchema.pick({
    title: true,
    phone: true,
  }).partial(),
  doctor_chamber: AdminChamberInputSchema.pick({
    chamberName: true,
    serialPhone: true,
    address: true,
  })
    .extend({
      visitFeeBdt: fee.optional(),
      slots: AdminChamberInputSchema.shape.slots
        .unwrap()
        .refine(
          (slots) => !findOverlappingChamberSlotDay(slots),
          "একই দিনের দুটি সময় একে অন্যের সঙ্গে মিলে গেছে।",
        )
        .optional(),
    })
    .partial(),
  blood_bank_service: z.strictObject({ serviceFeeBdt: fee }),
  hospital_fee: z.strictObject({ feeBdt: fee }),
  test_price: z.strictObject({
    priceBdt: z
      .union([z.string(), z.number()])
      .transform(String)
      .pipe(
        z.string().regex(/^\d{1,10}(\.\d{1,2})?$/, "সঠিক টাকার পরিমাণ দিন।"),
      )
      .nullable(),
  }),
}
