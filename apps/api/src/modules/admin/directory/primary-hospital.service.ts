import { and, eq, isNull, sql } from "drizzle-orm"

import type { Database } from "../../../db"
import { auditEvents, healthcareFacilities } from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"
import { getAdminFacility } from "./admin-facilities-read.service"

/** Makes one published hospital lead the public hospital pages, replacing the current one. */
export function setPrimaryHospital(
  db: Database,
  facilityId: string,
  actorUserId: string,
) {
  return db.transaction(async (tx) => {
    const [hospital] = await tx
      .select({
        isPrimary: healthcareFacilities.isPrimary,
        publicationStatus: healthcareFacilities.publicationStatus,
      })
      .from(healthcareFacilities)
      .where(
        and(
          eq(healthcareFacilities.id, facilityId),
          eq(healthcareFacilities.facilityType, "hospital"),
          isNull(healthcareFacilities.deletedAt),
        ),
      )
      .for("update")
    if (!hospital) throw ApiError.notFound("হাসপাতাল খুঁজে পাওয়া যায়নি।")
    if (hospital.publicationStatus !== "PUBLISHED")
      throw ApiError.conflict("আগে হাসপাতালটি প্রকাশ করুন।")

    if (!hospital.isPrimary) {
      const [previous] = await tx
        .update(healthcareFacilities)
        .set({ isPrimary: false, updatedAt: new Date() })
        .where(eq(healthcareFacilities.isPrimary, true))
        .returning({ id: healthcareFacilities.id })
      await tx
        .update(healthcareFacilities)
        .set({
          isPrimary: true,
          updatedAt: new Date(),
          version: sql`${healthcareFacilities.version} + 1`,
        })
        .where(eq(healthcareFacilities.id, facilityId))
      await tx.insert(auditEvents).values({
        actorUserId,
        action: "PRIMARY_HOSPITAL_CHANGED",
        entityType: "healthcare_facility",
        entityId: facilityId,
        metadata: { previousHospitalId: previous?.id ?? null },
      })
    }
    return getAdminFacility(tx, facilityId)
  })
}
