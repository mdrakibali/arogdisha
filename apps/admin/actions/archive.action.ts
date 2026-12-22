"use server"

import { refresh } from "next/cache"
import { AdminArchiveInputSchema } from "@arogdisha/contracts"
import { z } from "zod"

import { adminClients } from "@/lib/api-client"
import { adminActionError, type AdminActionState } from "@/lib/admin-action"

const archiveInput = z.object({
  kind: z.enum([
    "doctor",
    "facility",
    "ambulance",
    "specialty",
    "test",
    "test-price",
  ]),
  id: z.uuid(),
  reason: AdminArchiveInputSchema.shape.reason,
})

export async function archiveRecord(
  input: z.input<typeof archiveInput>,
): Promise<AdminActionState> {
  try {
    const { kind, id, reason } = archiveInput.parse(input)
    const { admin } = await adminClients()
    const methods = {
      doctor: admin.archiveDoctor,
      facility: admin.archiveFacility,
      ambulance: admin.archiveAmbulance,
      specialty: admin.archiveSpecialty,
      test: admin.archiveMedicalTest,
      "test-price": admin.archiveTestPrice,
    }
    await methods[kind](id, reason)
    refresh()
    return { status: "success", message: "রেকর্ড আর্কাইভ করা হয়েছে।" }
  } catch (error) {
    return adminActionError(error)
  }
}
