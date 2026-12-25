"use server"

import { refresh } from "next/cache"
import { redirect } from "next/navigation"
import {
  AdminAmbulanceInputSchema,
  AdminFacilityInputSchema,
  AdminSourceInputSchema,
  PublicationStatusSchema,
} from "@arogdisha/contracts"
import { toLatinDigits } from "@arogdisha/utils"
import { z } from "zod"

import {
  adminActionError,
  formText,
  type AdminActionState,
} from "@/lib/admin-action"
import { adminClients } from "@/lib/api-client"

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
    const name = formText(form, "name")
    const registryCode = formText(form, "registryCode") || null
    const googleMapsUrl = formText(form, "mapsUrl") || null
    const sourceNote = formText(form, "sourceNote")
    const publicationStatus = PublicationStatusSchema.parse(
      formText(form, "publicationStatus") || "DRAFT",
    )
    const common = {
      name,
      upazilaSlug: formText(form, "area"),
      address: formText(form, "address") || null,
      phonePrimary: formText(form, "phone") || null,
      phoneSecondary: formText(form, "phoneSecondary") || null,
      publicationStatus,
    }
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
    const version = formText(form, "version")
    const expectedVersion =
      itemId && type !== "ambulance"
        ? z.coerce.number().int().positive().parse(version)
        : undefined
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
    const input =
      type === "ambulance"
        ? AdminAmbulanceInputSchema.parse({
            ...common,
            vehicleType: registryCode,
            coverageArea: formText(form, "coverageArea") || null,
            publishedFareBdt:
              toLatinDigits(formText(form, "publishedFare")) || null,
          })
        : AdminFacilityInputSchema.parse({
            ...common,
            facilityType: type,
            googleMapsUrl,
            email: formText(form, "email") || null,
            overview: formText(form, "overview") || null,
            openingHours: formText(form, "openingHours") || null,
            ...(type === "pharmacy"
              ? { licenseNo: registryCode }
              : { dghsCode: registryCode }),
          })
    if (type === "ambulance" && googleMapsUrl) {
      return {
        status: "error",
        message: "অ্যাম্বুলেন্স রেকর্ডে Google Maps লিঙ্ক সংরক্ষণ করা যায় না।",
      }
    }
    const sourceId = sourceNote
      ? (
          await admin.createSource(
            AdminSourceInputSchema.parse({
              sourceType: "FIELD_VERIFICATION",
              name: name.slice(0, 160),
              notes: sourceNote,
            }),
          )
        ).data.id
      : undefined
    if ("facilityType" in input) {
      const uploaded = photo[0]
        ? await media.uploadAdminFile(photo[0], "FACILITY_PHOTO")
        : undefined
      const { facilityType, ...update } = {
        ...input,
        photoFileId: uploaded?.id,
        imageAlt: uploaded ? name : undefined,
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
