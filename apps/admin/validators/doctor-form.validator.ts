import {
  AdminChamberInputSchema,
  AdminChamberSlotInputSchema,
  AdminDoctorInputSchema,
  AdminSourceInputSchema,
  findOverlappingChamberSlotDay,
} from "@arogdisha/contracts"
import { z } from "zod"

import { parseWithRows } from "@/lib/form-errors"
import {
  formAmount,
  formPhone,
  formRowIds,
  formText,
  optionalFormText,
} from "@/lib/form-values"
import { sourceNoteSchema } from "@/validators/admin.validator"

const chamberFormSchema = AdminChamberInputSchema.omit({
  doctorId: true,
  sourceId: true,
}).extend({
  /** Undefined when the admin did not touch the schedule. */
  slots: z
    .array(AdminChamberSlotInputSchema)
    .max(21, "একটি চেম্বারে সর্বোচ্চ ২১টি সময় রাখা যায়।")
    .refine(
      (slots) => !findOverlappingChamberSlotDay(slots),
      "একই দিনের দুটি সময় মিলে যাচ্ছে। সময় ঠিক করুন।",
    )
    .optional(),
  notes: sourceNoteSchema,
})

const doctorFormSchema = AdminDoctorInputSchema.pick({
  fullName: true,
  degrees: true,
  bmdcRegistration: true,
  workplace: true,
}).extend({
  specialtyId: z.uuid("বিশেষজ্ঞতা তালিকা থেকে বেছে নিন।").nullable(),
  sourceUrl: AdminSourceInputSchema.shape.sourceUrl,
  chambers: z.array(chamberFormSchema).max(12),
})

function readChamber(form: FormData, prefix: string, isActive = true) {
  const facilityId = formText(form, `${prefix}facilityId`)
  const slots = formText(form, `${prefix}slots`)
  return {
    facilityId: facilityId && facilityId !== "none" ? facilityId : null,
    chamberName: formText(form, `${prefix}chamberName`),
    upazilaSlug: formText(form, `${prefix}upazilaSlug`),
    serialPhone: formPhone(form, `${prefix}serialPhone`),
    visitFeeBdt: formAmount(form, `${prefix}visitFeeBdt`),
    isPrimary: form.get(`${prefix}isPrimary`) === "on",
    isActive,
    slots: slots ? JSON.parse(slots) : undefined,
    notes: formText(form, `${prefix}notes`),
  }
}

export const parseChamberForm = (form: FormData, isActive?: boolean) =>
  chamberFormSchema.parse(readChamber(form, "", isActive))

/** A chamber card that was left empty on the new doctor page is not saved. */
export function parseDoctorForm(form: FormData) {
  const rowIds = formRowIds(form).filter((id) =>
    [
      "chamberName",
      "upazilaSlug",
      "slots",
      "visitFeeBdt",
      "serialPhone",
      "notes",
    ].some((field) => formText(form, `${id}.${field}`)),
  )
  return parseWithRows(
    doctorFormSchema,
    {
      fullName: formText(form, "fullName"),
      degrees: formText(form, "degrees"),
      bmdcRegistration: optionalFormText(form, "bmdcRegistration"),
      workplace: optionalFormText(form, "workplace"),
      specialtyId: optionalFormText(form, "specialtyId"),
      sourceUrl: optionalFormText(form, "sourceUrl"),
      chambers: rowIds.map((id) => readChamber(form, `${id}.`)),
    },
    "chambers",
    rowIds,
  )
}
