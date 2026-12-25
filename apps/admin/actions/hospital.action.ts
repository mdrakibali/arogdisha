"use server"

import { refresh } from "next/cache"
import { AdminHospitalSectionsUpdateSchema } from "@arogdisha/contracts"
import { toLatinDigits } from "@arogdisha/utils"
import { z } from "zod"

import {
  adminActionError,
  formText,
  type AdminActionState,
} from "@/lib/admin-action"
import { adminClients } from "@/lib/api-client"

export async function saveHospitalSection(
  id: string | undefined,
  section: "departments" | "visitorSteps",
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  if (!id)
    return { status: "error", message: "আগে হাসপাতালের মূল রেকর্ড সংরক্ষণ করুন।" }
  try {
    const facilityId = z.uuid().parse(id)
    const expectedVersion = z.coerce
      .number()
      .int()
      .positive()
      .parse(formText(form, "version"))
    const count = z.coerce
      .number()
      .int()
      .min(0)
      .max(100)
      .parse(formText(form, "count"))
    const indices = Array.from({ length: count }, (_, index) => index)
    const { admin, media } = await adminClients()
    if (section === "departments") {
      await admin.updateHospitalSections(
        facilityId,
        AdminHospitalSectionsUpdateSchema.parse({
          expectedVersion,
          departments: indices.map((index) => ({
            name: formText(form, `deptName-${index}`),
            floorOrBuilding: formText(form, `deptFloor-${index}`) || null,
            opdHours: formText(form, `deptHours-${index}`) || null,
            sortOrder: index,
          })),
        }),
      )
    } else {
      const hospital = (await admin.getHospitalSections(facilityId)).data
      if (hospital.version !== expectedVersion)
        return {
          status: "error",
          message: "হাসপাতালের রেকর্ড পরিবর্তিত হয়েছে। আবার খুলুন।",
        }
      const draft = AdminHospitalSectionsUpdateSchema.parse({
        expectedVersion,
        visitorSteps: indices.map((index) => {
          const existing = hospital.visitorSteps.find(
            ({ id }) => id === formText(form, `stepId-${index}`),
          )
          return {
            stepNumber: Number(
              toLatinDigits(formText(form, `stepNum-${index}`)),
            ),
            title: formText(form, `stepTitle-${index}`),
            description: formText(form, `stepDesc-${index}`),
            photoFileId: existing?.photoFileId ?? null,
            imageAlt: existing?.imageAlt ?? null,
            sortOrder: index,
          }
        }),
      })
      const visitorSteps = []
      for (const [index, step] of (draft.visitorSteps ?? []).entries()) {
        const photo = form.get(`stepMedia-${index}`)
        const uploaded =
          photo instanceof File && photo.size
            ? await media.uploadAdminFile(photo, "HOSPITAL_GUIDE_MEDIA")
            : undefined
        visitorSteps.push(
          uploaded
            ? { ...step, photoFileId: uploaded.id, imageAlt: step.title }
            : step,
        )
      }
      await admin.updateHospitalSections(facilityId, {
        expectedVersion,
        visitorSteps,
      })
    }
    refresh()
    return { status: "success", message: "হাসপাতালের তথ্য হালনাগাদ হয়েছে।" }
  } catch (error) {
    return adminActionError(error)
  }
}

export async function saveHospitalFees(
  id: string,
  expectedVersion: number,
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    const { admin } = await adminClients()
    const facilityId = z.uuid().parse(id)
    const { data: existing } = await admin.getHospitalSections(facilityId)
    if (existing.version !== expectedVersion) {
      return {
        status: "error",
        message: "হাসপাতালের রেকর্ড পরিবর্তিত হয়েছে। আবার খুলুন।",
      }
    }
    const count = z.coerce
      .number()
      .int()
      .min(0)
      .max(100)
      .parse(formText(form, "count"))
    const fees = Array.from({ length: count }, (_, index) => {
      const fee = existing.fees.find(
        ({ id }) => id === formText(form, `feeId-${index}`),
      )
      return {
        // The id keeps the fee's verification when its amount is unchanged.
        ...(fee ? { id: fee.id } : {}),
        serviceName: formText(form, `feeName-${index}`),
        feeBdt: toLatinDigits(formText(form, `feeAmount-${index}`)) || null,
        counterLocation: formText(form, `feeCounter-${index}`) || null,
        sourceId: formText(form, `feeSource-${index}`) || fee?.sourceId || null,
      }
    })
    await admin.updateHospitalSections(
      facilityId,
      AdminHospitalSectionsUpdateSchema.parse({ expectedVersion, fees }),
    )
    refresh()
    return { status: "success", message: "টিকিট ও সেবার ফি হালনাগাদ হয়েছে।" }
  } catch (error) {
    return adminActionError(error)
  }
}

export async function makePrimaryHospital(
  id: string,
): Promise<AdminActionState> {
  try {
    const { admin } = await adminClients()
    await admin.setPrimaryHospital(z.uuid().parse(id))
    refresh()
    return { status: "success", message: "এটি এখন ওয়েবসাইটের প্রধান হাসপাতাল।" }
  } catch (error) {
    return adminActionError(error)
  }
}
