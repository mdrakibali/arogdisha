"use server"

import { refresh } from "next/cache"
import { z } from "zod"

import {
  adminActionError,
  formVersion,
  type AdminActionState,
} from "@/lib/admin-action"
import { adminClients } from "@/lib/api-client"
import {
  parseDepartmentsForm,
  parseFeesForm,
  parseVisitorStepsForm,
} from "@/validators/hospital-form.validator"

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
    const expectedVersion = formVersion(form)
    const { admin, media } = await adminClients()
    if (section === "departments") {
      await admin.updateHospitalSections(
        facilityId,
        parseDepartmentsForm(form, expectedVersion),
      )
    } else {
      const hospital = (await admin.getHospitalSections(facilityId)).data
      if (hospital.version !== expectedVersion)
        return {
          status: "error",
          message: "হাসপাতালের রেকর্ড পরিবর্তিত হয়েছে। আবার খুলুন।",
        }
      const drafts = parseVisitorStepsForm(
        form,
        expectedVersion,
        hospital.visitorSteps,
      )
      const visitorSteps = []
      for (const { step, photo } of drafts) {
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
    await admin.updateHospitalSections(
      facilityId,
      parseFeesForm(form, expectedVersion, existing.fees),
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
