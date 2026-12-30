"use server"

import { refresh } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

import { adminActionError, type AdminActionState } from "@/lib/admin-action"
import { adminClients } from "@/lib/api-client"
import { parseCatalogForm } from "@/validators/admin.validator"

export async function saveCatalogItem(
  kind: "specialty" | "medical-test",
  id: string | undefined,
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    const itemId = z.uuid().optional().parse(id)
    const item = parseCatalogForm(kind, form)
    const { admin } = await adminClients()
    if (item.kind === "specialty") {
      if (itemId) await admin.updateSpecialty(itemId, item.body)
      else await admin.createSpecialty(item.body)
    } else {
      if (itemId) await admin.updateMedicalTest(itemId, item.body)
      else await admin.createMedicalTest(item.body)
    }
  } catch (error) {
    return adminActionError(error)
  }
  // A new item opens the list, so a second press cannot add it twice.
  if (!id) redirect(kind === "specialty" ? "/specialties" : "/medical-tests")
  refresh()
  return { status: "success", message: "ক্যাটালগের তথ্য সংরক্ষিত হয়েছে।" }
}
