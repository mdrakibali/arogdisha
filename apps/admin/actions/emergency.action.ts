"use server"

import { refresh } from "next/cache"
import { redirect } from "next/navigation"
import {
  AdminEmergencyContactInputSchema,
  AdminSourceInputSchema,
} from "@arogdisha/contracts"
import { toLatinDigits } from "@arogdisha/utils"
import { z } from "zod"

import {
  adminActionError,
  formText,
  type AdminActionState,
} from "@/lib/admin-action"
import { adminClients } from "@/lib/api-client"

export async function saveEmergencyContact(
  id: string | undefined,
  version: number | undefined,
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    const contactId = z.uuid().optional().parse(id)
    const { admin } = await adminClients()
    if (contactId && formText(form, "intent") === "archive") {
      await admin.archiveEmergencyContact(contactId)
    } else {
      const area = formText(form, "area")
      const input = AdminEmergencyContactInputSchema.parse({
        title: formText(form, "title"),
        phone: toLatinDigits(formText(form, "phone")),
        category: formText(form, "category"),
        // Changing the area is not part of an update.
        ...(contactId
          ? {}
          : { upazilaSlug: area && area !== "all" ? area : null }),
        is247: form.get("is247") === "on",
      })
      const sourceNote = formText(form, "sourceNote")
      const sourceId = sourceNote
        ? (
            await admin.createSource(
              AdminSourceInputSchema.parse({
                sourceType: "FIELD_VERIFICATION",
                name: input.title,
                notes: sourceNote,
              }),
            )
          ).data.id
        : undefined
      if (!contactId) {
        await admin.createEmergencyContact({ ...input, sourceId })
      } else {
        await admin.updateEmergencyContact(contactId, {
          ...input,
          sourceId,
          expectedVersion: z.number().int().positive().parse(version),
        })
        refresh()
        return { status: "success", message: "জরুরি নম্বর সংরক্ষিত হয়েছে।" }
      }
    }
  } catch (error) {
    return adminActionError(error)
  }
  redirect("/emergency")
}
