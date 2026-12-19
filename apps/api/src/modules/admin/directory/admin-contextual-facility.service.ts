import {
  AdminFacilityLookupItemSchema,
  type AdminFacilityLookupQuerySchema,
  type AdminFacilityServiceUpdateSchema,
} from "@arogdisha/contracts"
import { and, asc, eq, ilike, inArray, isNull, not, sql } from "drizzle-orm"
import type { z } from "zod"

import type { Database } from "../../../db"
import {
  auditEvents,
  facilityServices,
  healthcareFacilities,
  upazilas,
} from "../../../db/schema"
import { delegatedScopeFilter } from "../../../middleware/authorization"
import { ApiError } from "../../../utils/apiError"
import { containsPattern } from "../../../utils/like"
import { getAdminFacility } from "./admin-facilities-read.service"
import type { DirectoryActor } from "./directory-scope"

export async function lookupPriceFacilities(
  db: Database,
  actor: DirectoryActor,
  query: z.output<typeof AdminFacilityLookupQuerySchema>,
) {
  if (
    actor.role !== "ADMIN" &&
    actor.role !== "MODERATOR" &&
    actor.role !== "VERIFIER"
  )
    throw ApiError.forbidden()
  const pattern = containsPattern(query.q)
  const scope =
    actor.role === "VERIFIER"
      ? delegatedScopeFilter(db, actor.id, "VERIFIER", {
          upazilaId: healthcareFacilities.upazilaId,
          category: sql`case when ${healthcareFacilities.facilityType} = 'clinic_diagnostic' then 'clinic' end`,
        })
      : undefined
  const rows = await db
    .select({
      id: healthcareFacilities.id,
      name: healthcareFacilities.name,
      upazila: upazilas.slug,
      facilityType: healthcareFacilities.facilityType,
    })
    .from(healthcareFacilities)
    .innerJoin(upazilas, eq(upazilas.id, healthcareFacilities.upazilaId))
    .where(
      and(
        isNull(healthcareFacilities.deletedAt),
        not(healthcareFacilities.isSample),
        inArray(healthcareFacilities.facilityType, [
          "hospital",
          "clinic_diagnostic",
        ]),
        query.facilityType
          ? eq(healthcareFacilities.facilityType, query.facilityType)
          : undefined,
        query.upazila ? eq(upazilas.slug, query.upazila) : undefined,
        pattern ? ilike(healthcareFacilities.name, pattern) : undefined,
        scope,
      ),
    )
    .orderBy(asc(healthcareFacilities.name), asc(healthcareFacilities.id))
    .limit(query.limit)
  return rows.map((row) => AdminFacilityLookupItemSchema.parse(row))
}

export async function saveFacilityServices(
  db: Database,
  id: string,
  actorUserId: string,
  input: z.output<typeof AdminFacilityServiceUpdateSchema>,
) {
  return db.transaction(async (tx) => {
    const [facility] = await tx
      .select({ version: healthcareFacilities.version })
      .from(healthcareFacilities)
      .where(
        and(
          eq(healthcareFacilities.id, id),
          isNull(healthcareFacilities.deletedAt),
          inArray(healthcareFacilities.facilityType, [
            "clinic_diagnostic",
            "pharmacy",
          ]),
        ),
      )
      .for("update")
    if (!facility) throw ApiError.notFound()
    if (facility.version !== input.expectedVersion)
      throw ApiError.conflict("প্রতিষ্ঠানের তথ্য পরিবর্তিত হয়েছে।")

    await tx.delete(facilityServices).where(eq(facilityServices.facilityId, id))
    if (input.services.length)
      await tx
        .insert(facilityServices)
        .values(input.services.map((item) => ({ ...item, facilityId: id })))
    await tx
      .update(healthcareFacilities)
      .set({
        version: sql`${healthcareFacilities.version} + 1`,
        updatedAt: new Date(),
        verificationStatus: "NEEDS_REVERIFICATION",
        lastVerifiedAt: null,
      })
      .where(eq(healthcareFacilities.id, id))
    await tx.insert(auditEvents).values({
      actorUserId,
      entityId: id,
      entityType: "healthcare_facility",
      action: "FACILITY_SERVICES_UPDATED",
    })
    return getAdminFacility(tx, id)
  })
}
