"use server"

import { refresh } from "next/cache"
import { redirect } from "next/navigation"
import {
  AdminSourceInputSchema,
  AdminTestPriceUpsertSchema,
} from "@arogdisha/contracts"
import { z } from "zod"

import {
  adminActionError,
  formText,
  type AdminActionState,
} from "@/lib/admin-action"
import { adminClients } from "@/lib/api-client"

export async function saveTestPrice(
  id: string | undefined,
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  let savedId: string
  try {
    const { admin } = await adminClients()
    const facilityId = z.uuid().parse(formText(form, "facilityId"))
    const testId = z.uuid().parse(formText(form, "name"))
    const existing = id
      ? (await admin.getTestPrice(z.uuid().parse(id))).data
      : undefined
    if (
      existing &&
      (existing.facilityId !== facilityId || existing.testId !== testId)
    ) {
      return {
        status: "error",
        message: "প্রতিষ্ঠান বা পরীক্ষা বদলাতে একটি নতুন মূল্য রেকর্ড তৈরি করুন।",
      }
    }
    const expectedVersion = existing
      ? z.coerce.number().int().positive().parse(formText(form, "version"))
      : undefined
    if (existing && expectedVersion !== existing.version) {
      return {
        status: "error",
        message: "রেকর্ডটি পরিবর্তিত হয়েছে। নতুন তথ্য দেখে আবার চেষ্টা করুন।",
      }
    }
    const rawAmount = formText(form, "address").replace(/[০-৯]/g, (n) =>
      String("০১২৩৪৫৬৭৮৯".indexOf(n)),
    )
    const priceBdt = AdminTestPriceUpsertSchema.shape.priceBdt.parse(
      rawAmount || null,
    )
    const notes = formText(form, "sourceNote")
    const effectiveDate = formText(form, "registryCode").replace(
      /[০-৯]/g,
      (n) => String("০১২৩৪৫৬৭৮৯".indexOf(n)),
    )
    const sourceId = notes
      ? (
          await admin.createSource(
            AdminSourceInputSchema.parse({
              name: "প্রতিষ্ঠানের প্রকাশিত মূল্য তালিকা",
              sourceType: "PROVIDER_RATE_CARD",
              notes: effectiveDate
                ? `কার্যকর তারিখ: ${z.iso.date().parse(effectiveDate)}\n${notes}`
                : notes,
            }),
          )
        ).data.id
      : existing?.sourceId
    const input = AdminTestPriceUpsertSchema.parse({
      facilityId,
      testId,
      priceBdt,
      expectedVersion,
      sourceId,
    })
    const { data } = await admin.upsertTestPrice(input)
    savedId = data.id
  } catch (error) {
    return adminActionError(error)
  }
  if (!id) redirect(`/test-prices/${savedId}`)
  refresh()
  return { status: "success", message: "পরীক্ষার মূল্য সংরক্ষিত হয়েছে।" }
}
