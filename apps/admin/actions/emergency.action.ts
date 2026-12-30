"use server"

import { refresh } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

import { adminActionError, type AdminActionState } from "@/lib/admin-action"
import { adminClients } from "@/lib/api-client"
import { createFieldSource } from "@/lib/field-source"
import { formText } from "@/lib/form-values"
import { parseEmergencyForm } from "@/validators/admin.validator"

export async function saveEmergencyContact(
  id: string | undefined,
  version: number | undefined,
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    const contactId = z.uuid().optional().parse(id)
    if (contactId && formText(form, "intent") === "archive") {
      const { admin } = await adminClients()
      await admin.archiveEmergencyContact(contactId)
    } else {
      const { notes, ...input } = parseEmergencyForm(form, !contactId)
      const { admin } = await adminClients()
      const sourceId = await createFieldSource(admin, input.title, notes)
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
