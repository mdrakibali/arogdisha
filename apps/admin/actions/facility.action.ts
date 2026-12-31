"use server"

import { refresh } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

import {
  adminActionError,
  formVersion,
  type AdminActionState,
} from "@/lib/admin-action"
import { adminClients } from "@/lib/api-client"
import { createFieldSource } from "@/lib/field-source"
import { formText } from "@/lib/form-values"
import { parseFacilityForm } from "@/validators/facility-form.validator"

const entity = z.enum([
  "hospital",
  "clinic_diagnostic",
  "blood_bank",
  "pharmacy",
  "ambulance",
])
const route = {
  hospital: "/hospitals",
  clinic_diagnostic: "/clinics",
  blood_bank: "/blood-banks",
  pharmacy: "/pharmacies-ambulances",
  ambulance: "/pharmacies-ambulances",
}

export async function saveFacility(
  kind: z.output<typeof entity>,
  id: string | undefined,
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  let savedId: string
  try {
    const itemId = z.uuid().optional().parse(id)
    const type = entity.parse(kind)
    const { notes, ...input } = parseFacilityForm(type, form)
    const { name, publicationStatus } = input
    const { admin, media } = await adminClients()
    const photo = form
      .getAll("facilityImage")
      .filter((file): file is File => file instanceof File && file.size > 0)
    if (photo.length > 1 || (type === "ambulance" && photo.length)) {
      return {
        status: "error",
        message: "একটি প্রতিষ্ঠানে একটি মূল ছবি রাখা যায়।",
      }
    }
    const expectedVersion =
      itemId && type !== "ambulance" ? formVersion(form) : undefined
    if (publicationStatus === "PUBLISHED" && !itemId) {
      return { status: "error", message: "আগে রেকর্ড সংরক্ষণ ও যাচাই করুন।" }
    }
    if (itemId && type !== "ambulance") {
      const { data: existing } = await admin.getFacility(itemId)
      if (existing.facilityType !== type)
        return { status: "error", message: "প্রতিষ্ঠানের ধরন মিলছে না।" }
      if (
        publicationStatus === "PUBLISHED" &&
        existing.publicationStatus !== "PUBLISHED" &&
        existing.verificationStatus !== "VERIFIED"
      ) {
        return { status: "error", message: "প্রকাশের আগে রেকর্ডটি যাচাই করুন।" }
      }
      if (existing.version !== expectedVersion)
        return { status: "error", message: "রেকর্ডটি পরিবর্তিত হয়েছে। আবার খুলুন।" }
    }
    if (itemId && type === "ambulance" && publicationStatus === "PUBLISHED") {
      const { data: existing } = await admin.getAmbulance(itemId)
      if (
        existing.publicationStatus !== "PUBLISHED" &&
        existing.verificationStatus !== "VERIFIED"
      ) {
        return { status: "error", message: "প্রকাশের আগে রেকর্ডটি যাচাই করুন।" }
      }
    }
    const sourceId = await createFieldSource(admin, name, notes)
    if ("facilityType" in input) {
      const uploaded = photo[0]
        ? await media.uploadAdminFile(photo[0], "FACILITY_PHOTO")
        : undefined
      const removePhoto = formText(form, "removePhoto") === "1"
      const { facilityType, ...update } = {
        ...input,
        photoFileId: uploaded ? uploaded.id : removePhoto ? null : undefined,
        imageAlt: uploaded
          ? name.slice(0, 160)
          : removePhoto
            ? null
            : undefined,
      }
      const result = itemId
        ? await admin.updateFacility(itemId, {
            ...update,
            sourceId,
            expectedVersion,
          })
        : await admin.createFacility({ ...update, facilityType, sourceId })
      savedId = result.data.id
    } else {
      const result = itemId
        ? await admin.updateAmbulance(itemId, { ...input, sourceId })
        : await admin.createAmbulance({ ...input, sourceId })
      savedId = result.data.id
    }
  } catch (error) {
    return adminActionError(error)
  }
  if (!id) redirect(`${route[kind]}/${savedId}`)
  refresh()
  return { status: "success", message: "প্রতিষ্ঠানের তথ্য সংরক্ষণ করা হয়েছে।" }
}
