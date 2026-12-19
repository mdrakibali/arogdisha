import { CorrectionPayloadSchemas } from "@arogdisha/contracts"
import { and, eq, isNull, sql } from "drizzle-orm"

import type { Database } from "../../db"
import { bloodBankServices, doctorChambers, doctors, healthcareFacilities, hospitalFees } from "../../db/schema"
import { ApiError } from "../../utils/apiError"

export async function applyChildCorrection(
  tx: Pick<Database, "select" | "update">,
  target: "doctor_chamber" | "blood_bank_service" | "hospital_fee",
  id: string,
  version: number,
  payload: unknown,
) {
  const patch = CorrectionPayloadSchemas[target].safeParse(payload)
  if (!patch.success || !Object.keys(patch.data).length)
    throw ApiError.conflict("প্রস্তাবিত সংশোধন গ্রহণযোগ্য নয়।")

  if (target === "doctor_chamber") {
    const [parent] = await tx.select({ id: doctors.id }).from(doctors)
      .innerJoin(doctorChambers, eq(doctors.id, doctorChambers.doctorId))
      .where(and(eq(doctorChambers.id, id), eq(doctors.publicationStatus, "PUBLISHED"), isNull(doctors.deletedAt)))
      .for("update", { of: doctors })
    if (!parent) throw ApiError.conflict("মূল রেকর্ডটি আর প্রকাশিত নেই।")
    return tx.update(doctorChambers).set({
      ...patch.data,
      lastVerifiedAt: null,
      verificationStatus: "NEEDS_REVERIFICATION",
      updatedAt: new Date(),
      version: sql`${doctorChambers.version} + 1`,
    }).where(and(eq(doctorChambers.id, id), eq(doctorChambers.version, version), eq(doctorChambers.isActive, true)))
      .returning({ id: doctorChambers.id })
  }

  const table = target === "hospital_fee" ? hospitalFees : bloodBankServices
  const [parent] = await tx.select({ id: healthcareFacilities.id }).from(healthcareFacilities)
    .innerJoin(table, eq(table.facilityId, healthcareFacilities.id))
    .where(and(eq(table.id, id), eq(healthcareFacilities.publicationStatus, "PUBLISHED"), isNull(healthcareFacilities.deletedAt)))
    .for("update", { of: healthcareFacilities })
  if (!parent) throw ApiError.conflict("মূল রেকর্ডটি আর প্রকাশিত নেই।")
  const changed = await tx.update(table).set({
    ...patch.data,
    lastVerifiedAt: null,
    verificationStatus: "NEEDS_REVERIFICATION",
    version: sql`${table.version} + 1`,
  }).where(and(eq(table.id, id), eq(table.version, version))).returning({ id: table.id })

  if (changed.length) await tx.update(healthcareFacilities)
    .set({ version: sql`${healthcareFacilities.version} + 1` })
    .where(eq(healthcareFacilities.id, parent.id))
  return changed
}
