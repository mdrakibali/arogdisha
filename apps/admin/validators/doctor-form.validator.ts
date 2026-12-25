import {
  AdminChamberInputSchema,
  AdminChamberSlotInputSchema,
} from "@arogdisha/contracts"
import { toLatinDigits } from "@arogdisha/utils"
import { z } from "zod"

import { formText } from "@/lib/admin-action"

const slotsSchema = z.array(
  z
    .object({
      weekday: z.string().min(1, "সময় দিলে অন্তত একটি দিন বাছুন।"),
      startTimeDhaka: z.string().min(1, "প্রতিটি দিনের শুরু ও শেষের সময় দিন।"),
      endTimeDhaka: z.string().min(1, "প্রতিটি দিনের শুরু ও শেষের সময় দিন।"),
    })
    .pipe(AdminChamberSlotInputSchema),
)

/** `slots` is undefined when the admin did not touch the schedule. */
function parseSlots(value: string) {
  return value ? slotsSchema.parse(JSON.parse(value)) : undefined
}

export function parseChamberForm(form: FormData, prefix = "", isActive = true) {
  const get = (field: string) => formText(form, `${prefix}${field}`)
  const facilityId = get("facilityId")
  const slots = parseSlots(get("slots"))
  const chamber = AdminChamberInputSchema.omit({
    doctorId: true,
    slots: true,
  }).parse({
    facilityId: facilityId && facilityId !== "none" ? facilityId : null,
    chamberName: get("facility"),
    upazilaSlug: get("area"),
    serialPhone: toLatinDigits(get("phone")) || null,
    visitFeeBdt: toLatinDigits(get("fee")) || null,
    isPrimary: form.get(`${prefix}primary`) === "on",
    isActive,
  })
  return { ...chamber, slots }
}
