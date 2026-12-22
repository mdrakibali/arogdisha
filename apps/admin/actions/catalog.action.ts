"use server"

import { refresh } from "next/cache"
import {
  AdminMedicalTestInputSchema,
  AdminSpecialtyInputSchema,
} from "@arogdisha/contracts"
import { z } from "zod"

import {
  adminActionError,
  formText,
  type AdminActionState,
} from "@/lib/admin-action"
import { adminClients } from "@/lib/api-client"

export async function saveCatalogItem(
  kind: "specialty" | "medical-test",
  id: string | undefined,
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    const itemId = z.uuid().optional().parse(id)
    const name = formText(form, "name")
    const detail = formText(form, "sourceNote") || null
    const option = formText(form, "area")
    const { admin } = await adminClients()
    if (kind === "specialty") {
      const body = AdminSpecialtyInputSchema.parse({
        name,
        iconName: option,
        description: detail,
      })
      if (itemId) await admin.updateSpecialty(itemId, body)
      else await admin.createSpecialty(body)
    } else {
      const body = AdminMedicalTestInputSchema.parse({
        name,
        category: option,
        shortName: detail,
      })
      if (itemId) await admin.updateMedicalTest(itemId, body)
      else await admin.createMedicalTest(body)
    }
    refresh()
    return { status: "success", message: "ক্যাটালগের তথ্য সংরক্ষিত হয়েছে।" }
  } catch (error) {
    return adminActionError(error)
  }
}
