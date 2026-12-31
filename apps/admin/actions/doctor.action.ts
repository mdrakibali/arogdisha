"use server"

import { refresh } from "next/cache"
import { redirect } from "next/navigation"
import {
  AdminDoctorCreateSchema,
  AdminDoctorInputSchema,
  AdminSourceInputSchema,
} from "@arogdisha/contracts"
import { z } from "zod"

import {
  adminActionError,
  formVersion,
  type AdminActionState,
} from "@/lib/admin-action"
import { adminClients } from "@/lib/api-client"
import { createFieldSource } from "@/lib/field-source"
import { formText } from "@/lib/form-values"
import {
  parseChamberForm,
  parseDoctorForm,
} from "@/validators/doctor-form.validator"

export async function saveDoctor(
  id: string | undefined,
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  let savedSlug: string
  try {
    const itemId = z.uuid().optional().parse(id)
    const intent = z
      .enum(["draft", "submit", "publish"])
      .parse(formText(form, "intent") || "submit")
    const { specialtyId, sourceUrl, chambers, ...profile } =
      parseDoctorForm(form)
    const { admin, media } = await adminClients()
    const current = itemId ? (await admin.getDoctor(itemId)).data : undefined
    const expectedVersion = current ? formVersion(form) : undefined
    if (current && current.version !== expectedVersion)
      return { status: "error", message: "রেকর্ডটি পরিবর্তিত হয়েছে। আবার খুলুন।" }
    if (
      intent === "publish" &&
      current?.publicationStatus !== "PUBLISHED" &&
      current?.verificationStatus !== "VERIFIED"
    ) {
      return { status: "error", message: "প্রকাশের আগে রেকর্ডটি যাচাই করুন।" }
    }
    // The form edits the first specialty. The others stay as they are.
    const selected = current?.specialties.map(({ id }) => id) ?? []
    const body = AdminDoctorInputSchema.parse({
      ...profile,
      specialtyIds: [
        ...new Set([
          ...(specialtyId ? [specialtyId] : []),
          ...selected.slice(1),
        ]),
      ],
      publicationStatus:
        intent === "publish"
          ? "PUBLISHED"
          : intent === "draft"
            ? "DRAFT"
            : (current?.publicationStatus ?? "DRAFT"),
    })
    const photo = form.get("portrait")
    const uploaded =
      photo instanceof File && photo.size
        ? await media.uploadAdminFile(photo, "DOCTOR_PHOTO")
        : undefined
    const sourceId = sourceUrl
      ? (
          await admin.createSource(
            AdminSourceInputSchema.parse({
              sourceType: "OFFICIAL_WEBSITE",
              name: body.fullName,
              sourceUrl,
            }),
          )
        ).data.id
      : undefined
    const removePhoto = formText(form, "removePhoto") === "1"
    const input = {
      ...body,
      sourceId,
      photoFileId: uploaded ? uploaded.id : removePhoto ? null : undefined,
      imageAlt: uploaded ? body.fullName : removePhoto ? null : undefined,
    }
    const sameSpecialties =
      input.specialtyIds.length === selected.length &&
      input.specialtyIds.every((id) => selected.includes(id))
    const result = itemId
      ? await admin.updateDoctor(itemId, {
          ...input,
          expectedVersion,
          specialtyIds: sameSpecialties ? undefined : body.specialtyIds,
        })
      : await admin.createDoctor(
          AdminDoctorCreateSchema.parse({
            ...input,
            chambers: await Promise.all(
              chambers.map(async ({ notes, ...chamber }) => ({
                ...chamber,
                sourceId:
                  (await createFieldSource(
                    admin,
                    chamber.chamberName,
                    notes,
                  )) ?? sourceId,
              })),
            ),
          }),
        )
    savedSlug = result.data.slug
  } catch (error) {
    return adminActionError(error)
  }
  if (!id) redirect(`/doctors/${encodeURIComponent(savedSlug)}`)
  refresh()
  return { status: "success", message: "ডাক্তারের তথ্য সংরক্ষণ করা হয়েছে।" }
}

export async function saveChamber(
  doctorId: string,
  chamberId: string | undefined,
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    const { admin } = await adminClients()
    const doctor = (await admin.getDoctor(z.uuid().parse(doctorId))).data
    const id = z.uuid().optional().parse(chamberId)
    const current = id
      ? doctor.chambers.find((chamber) => chamber.id === id)
      : undefined
    if (id && !current)
      return { status: "error", message: "চেম্বারটি পাওয়া যায়নি।" }
    if (current && String(current.version) !== formText(form, "version")) {
      return {
        status: "error",
        message: "চেম্বারের তথ্য পরিবর্তিত হয়েছে। নতুন তথ্য দেখে আবার চেষ্টা করুন।",
      }
    }
    if (formText(form, "chamberIntent") === "deactivate" && id) {
      await admin.deactivateChamber(id)
      refresh()
      return { status: "success", message: "চেম্বার নিষ্ক্রিয় করা হয়েছে।" }
    }
    const { slots, notes, ...input } = parseChamberForm(form, current?.isActive)
    const sourceId = await createFieldSource(admin, input.chamberName, notes)
    if (id) {
      await admin.updateChamber(id, {
        ...input,
        sourceId,
        slots,
        expectedVersion: current?.version,
      })
    } else {
      const result = await admin.createChamber({
        doctorId,
        ...input,
        sourceId,
        slots: slots ?? [],
      })
      refresh()
      return {
        status: "success",
        message: "চেম্বার সংরক্ষণ করা হয়েছে।",
        savedId: result.data.id,
      }
    }
    refresh()
    return { status: "success", message: "চেম্বার সংরক্ষণ করা হয়েছে।" }
  } catch (error) {
    return adminActionError(error)
  }
}
