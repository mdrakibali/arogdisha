"use server"

import { refresh } from "next/cache"
import { z } from "zod"
import {
  AdminFacilityServiceUpdateSchema,
  AdminBloodBankServicesUpdateSchema,
} from "@arogdisha/contracts"
import { adminClients } from "@/lib/api-client"
import { adminActionError } from "@/lib/admin-action"

const serviceRows = z
  .array(
    z.object({
      id: z.string(),
      name: z.string().trim().min(2).max(160),
      fee: z.string(),
      sourceId: z.uuid().nullable().optional(),
    }),
  )
  .max(100)

export async function saveFacilityServices(
  id: string,
  version: number,
  rows: z.input<typeof serviceRows>,
) {
  try {
    const { admin } = await adminClients()
    const { data: facility } = await admin.getFacility(z.uuid().parse(id))
    const entries = serviceRows.parse(rows)
    if (facility.facilityType === "blood_bank") {
      await admin.saveBloodBankServices(
        id,
        AdminBloodBankServicesUpdateSchema.parse({
          expectedVersion: version,
          services: entries.map(({ name, fee, sourceId }) => ({
            serviceName: name,
            serviceFeeBdt:
              fee
                .trim()
                .replace(/[০-৯]/g, (n) => String("০১২৩৪৫৬৭৮৯".indexOf(n))) ||
              null,
            sourceId: sourceId ?? facility.sourceId,
          })),
        }),
      )
    } else {
      if (entries.some(({ fee }) => fee)) {
        return {
          status: "error",
          message: "ডায়াগনস্টিক পরীক্ষার মূল্য পরীক্ষার মূল্য বিভাগ থেকে সংরক্ষণ করুন।",
        }
      }
      await admin.saveFacilityServices(
        id,
        AdminFacilityServiceUpdateSchema.parse({
          expectedVersion: version,
          services: entries.map(({ id, name }) => ({
            serviceKey: id,
            label: name,
          })),
        }),
      )
    }
    refresh()
    return { status: "success", message: "সেবার তালিকা সংরক্ষণ করা হয়েছে।" }
  } catch (error) {
    return adminActionError(error)
  }
}
