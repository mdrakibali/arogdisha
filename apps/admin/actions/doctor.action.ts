"use server"

import { refresh } from "next/cache"
import { redirect } from "next/navigation"
import {
  AdminChamberInputSchema, AdminDoctorInputSchema, AdminSourceInputSchema,
  WEEKDAY_LABEL_BN, WeekdaySchema,
} from "@arogdisha/contracts"
import { z } from "zod"

import { adminClients } from "@/lib/api-client"
import { adminActionError, formText, type AdminActionState } from "@/lib/admin-action"

export async function saveDoctor(
  id: string | undefined, _state: AdminActionState, form: FormData,
): Promise<AdminActionState> {
  let savedId: string
  try {
    const itemId = z.uuid().optional().parse(id)
    const intent = z.enum(["draft", "submit", "publish"]).parse(formText(form, "intent") || "submit")
    const { admin, media } = await adminClients()
    const current = itemId ? (await admin.getDoctor(itemId)).data : undefined
    const expectedVersion = current ? z.coerce.number().int().positive().parse(formText(form, "version")) : undefined
    if (current && current.version !== expectedVersion) return { status: "error", message: "রেকর্ডটি পরিবর্তিত হয়েছে। আবার খুলুন।" }
    if (intent === "publish" && current?.verificationStatus !== "VERIFIED") {
      return { status: "error", message: "প্রকাশের আগে রেকর্ডটি যাচাই করুন।" }
    }
    const specialtyId = formText(form, "specialty")
    const body = AdminDoctorInputSchema.parse({
      fullName: formText(form, "fullName"),
      degrees: formText(form, "qualifications"),
      bmdcRegistration: formText(form, "bmdcRegistration") || null,
      workplace: formText(form, "workplace") || null,
      specialtyIds: specialtyId
        ? [...new Set([specialtyId, ...(current?.specialties.slice(1).map(({ id }) => id) ?? [])])]
        : current?.specialties.map(({ id }) => id) ?? [],
      publicationStatus: intent === "publish" ? "PUBLISHED" : intent === "draft" ? "DRAFT" : current?.publicationStatus ?? "DRAFT",
    })
    const sourceUrl = formText(form, "sourceUrl")
    const source = sourceUrl ? AdminSourceInputSchema.parse({
      sourceType: "OFFICIAL_WEBSITE", name: body.fullName, sourceUrl,
    }) : undefined
    const photo = form.get("portrait")
    const uploaded = photo instanceof File && photo.size
      ? await media.uploadAdminFile(photo, "DOCTOR_PHOTO") : undefined
    const sourceId = source ? (await admin.createSource(source)).data.id : undefined
    const input = { ...body, sourceId, photoFileId: uploaded?.id, imageAlt: uploaded ? body.fullName : undefined }
    const selected = current?.specialties.map(({ id }) => id) ?? []
    const sameSpecialties = input.specialtyIds.length === selected.length &&
      input.specialtyIds.every((id) => selected.includes(id))
    const result = itemId
      ? await admin.updateDoctor(itemId, { ...input, expectedVersion, specialtyIds: sameSpecialties ? undefined : body.specialtyIds })
      : await admin.createDoctor(input)
    savedId = result.data.id
  } catch (error) {
    return adminActionError(error)
  }
  if (!id) redirect(`/doctors/${savedId}`)
  refresh()
  return { status: "success", message: "ডাক্তারের তথ্য সংরক্ষণ করা হয়েছে।" }
}

export async function saveChamber(
  doctorId: string, chamberId: string | undefined,
  _state: AdminActionState, form: FormData,
): Promise<AdminActionState> {
  try {
    const { admin } = await adminClients()
    const doctor = (await admin.getDoctor(z.uuid().parse(doctorId))).data
    const id = z.uuid().optional().parse(chamberId)
    const current = id ? doctor.chambers.find((chamber) => chamber.id === id) : undefined
    if (id && !current) return { status: "error", message: "চেম্বারটি পাওয়া যায়নি।" }
    if (current && String(current.version) !== formText(form, "version")) {
      return { status: "error", message: "চেম্বারের তথ্য পরিবর্তিত হয়েছে। নতুন তথ্য দেখে আবার চেষ্টা করুন।" }
    }
    if (formText(form, "chamberIntent") === "deactivate" && id) {
      await admin.deactivateChamber(id)
      refresh()
      return { status: "success", message: "চেম্বার নিষ্ক্রিয় করা হয়েছে।" }
    }
    if (form.getAll("photos").some((file) => file instanceof File && file.size)) {
      return { status: "error", message: "চেম্বারে ছবি সংযুক্ত করার ব্যবস্থা এখনও উপলব্ধ নয়।" }
    }
    const days = formText(form, "days")
    const startTimeDhaka = formText(form, "start")
    const endTimeDhaka = formText(form, "end")
    const weekdays = days ? days.split(/[,،]+/).map((day) => {
      const value = day.trim()
      return WeekdaySchema.parse(Object.entries(WEEKDAY_LABEL_BN).find(([, label]) => label === value)?.[0] ?? value.toUpperCase())
    }) : []
    const slots = weekdays.map((weekday) => ({ weekday, startTimeDhaka, endTimeDhaka, isActive: true }))
    const fee = formText(form, "fee").replace(/[০-৯]/g, (n) => String("০১২৩৪৫৬৭৮৯".indexOf(n)))
    const { doctorId: parentId, slots: parsedSlots, ...input } = AdminChamberInputSchema.parse({
      doctorId, chamberName: formText(form, "facility"), upazilaSlug: formText(form, "area"),
      serialPhone: formText(form, "phone") || null, visitFeeBdt: fee || null, slots,
      isPrimary: form.get("primary") === "on", isActive: current?.isActive ?? true,
    })
    const sourceNote = formText(form, "source")
    const sourceId = sourceNote ? (await admin.createSource(AdminSourceInputSchema.parse({
      sourceType: "FIELD_VERIFICATION", name: input.chamberName, notes: sourceNote,
    }))).data.id : undefined
    if (id) {
      await admin.updateChamber(id, {
        ...input, sourceId, slots: days ? parsedSlots : undefined, expectedVersion: current?.version,

      })
    } else {
      const result = await admin.createChamber({ doctorId: parentId, ...input, sourceId, slots: parsedSlots })
      refresh()
      return { status: "success", message: "চেম্বার সংরক্ষণ করা হয়েছে।", savedId: result.data.id }
    }
    refresh()
    return { status: "success", message: "চেম্বার সংরক্ষণ করা হয়েছে।" }
  } catch (error) {
    return adminActionError(error)
  }
}
