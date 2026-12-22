"use server"

import { refresh } from "next/cache"
import { redirect } from "next/navigation"
import {
  AdminDoctorCreateSchema,
  AdminDoctorInputSchema,
  AdminSourceInputSchema,
} from "@arogdisha/contracts"
import { z } from "zod"

import { parseChamberForm } from "@/validators/doctor-form.validator"
import { adminClients } from "@/lib/api-client"
import {
  adminActionError,
  formText,
  type AdminActionState,
} from "@/lib/admin-action"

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
    const { admin, media } = await adminClients()
    const current = itemId ? (await admin.getDoctor(itemId)).data : undefined
    const expectedVersion = current
      ? z.coerce.number().int().positive().parse(formText(form, "version"))
      : undefined
    if (current && current.version !== expectedVersion)
      return { status: "error", message: "রেকর্ডটি পরিবর্তিত হয়েছে। আবার খুলুন।" }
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
        ? [
            ...new Set([
              specialtyId,
              ...(current?.specialties.slice(1).map(({ id }) => id) ?? []),
            ]),
          ]
        : (current?.specialties.map(({ id }) => id) ?? []),
      publicationStatus:
        intent === "publish"
          ? "PUBLISHED"
          : intent === "draft"
            ? "DRAFT"
            : (current?.publicationStatus ?? "DRAFT"),
    })
    const totalChambers = itemId
      ? 0
      : z.coerce
          .number()
          .int()
          .min(0)
          .max(12)
          .parse(formText(form, "chamberCount"))
    const prefixes = Array.from(
      { length: totalChambers },
      (_, index) => `chamber-${index}-`,
    )
    if (
      prefixes.some((prefix) =>
        form
          .getAll(`${prefix}photos`)
          .some((file) => file instanceof File && file.size),
      )
    ) {
      return {
        status: "error",
        message: "চেম্বারে ছবি সংযুক্ত করার ব্যবস্থা এখনও উপলব্ধ নয়।",
      }
    }
    const chambers = prefixes.flatMap((prefix) => {
      if (
        !["facility", "days", "fee", "phone", "source"].some((field) =>
          formText(form, prefix + field),
        )
      )
        return []
      const sourceNote = formText(form, prefix + "source")
      return [{ input: parseChamberForm(form, prefix), sourceNote }]
    })
    const sourceUrl = formText(form, "sourceUrl")
    const source = sourceUrl
      ? AdminSourceInputSchema.parse({
          sourceType: "OFFICIAL_WEBSITE",
          name: body.fullName,
          sourceUrl,
        })
      : undefined
    const photo = form.get("portrait")
    const uploaded =
      photo instanceof File && photo.size
        ? await media.uploadAdminFile(photo, "DOCTOR_PHOTO")
        : undefined
    const sourceId = source
      ? (await admin.createSource(source)).data.id
      : undefined
    const input = {
      ...body,
      sourceId,
      photoFileId: uploaded?.id,
      imageAlt: uploaded ? body.fullName : undefined,
    }
    const selected = current?.specialties.map(({ id }) => id) ?? []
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
              chambers.map(async ({ input, sourceNote }) => ({
                ...input,
                sourceId: sourceNote
                  ? (
                      await admin.createSource(
                        AdminSourceInputSchema.parse({
                          sourceType: "FIELD_VERIFICATION",
                          name: input.chamberName,
                          notes: sourceNote,
                        }),
                      )
                    ).data.id
                  : sourceId,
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
    if (
      form.getAll("photos").some((file) => file instanceof File && file.size)
    ) {
      return {
        status: "error",
        message: "চেম্বারে ছবি সংযুক্ত করার ব্যবস্থা এখনও উপলব্ধ নয়।",
      }
    }
    const days = formText(form, "days")
    const { slots: parsedSlots, ...input } = parseChamberForm(
      form,
      "",
      current?.isActive ?? true,
    )
    const sourceNote = formText(form, "source")
    const sourceId = sourceNote
      ? (
          await admin.createSource(
            AdminSourceInputSchema.parse({
              sourceType: "FIELD_VERIFICATION",
              name: input.chamberName,
              notes: sourceNote,
            }),
          )
        ).data.id
      : undefined
    if (id) {
      await admin.updateChamber(id, {
        ...input,
        sourceId,
        slots: days ? parsedSlots : undefined,
        expectedVersion: current?.version,
      })
    } else {
      const result = await admin.createChamber({
        doctorId,
        ...input,
        sourceId,
        slots: parsedSlots,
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
