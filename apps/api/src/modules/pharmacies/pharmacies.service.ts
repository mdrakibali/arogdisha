import { and, eq, isNull, not } from "drizzle-orm"

import type { Database } from "../../db"
import { healthcareFacilities } from "../../db/schema"
import { ApiError } from "../../utils/apiError"
import { getPublishedFacilityBySlugOrId } from "../facilities/facilities.service"

export async function assertPublishedPharmacyExists(
  db: Database,
  facilityId: string,
): Promise<void> {
  const [row] = await db
    .select({ id: healthcareFacilities.id })
    .from(healthcareFacilities)
    .where(
      and(
        eq(healthcareFacilities.id, facilityId),
        eq(healthcareFacilities.facilityType, "pharmacy"),
        eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
        not(healthcareFacilities.isSample),
        isNull(healthcareFacilities.deletedAt),
      ),
    )
    .limit(1)

  if (!row) {
    throw ApiError.notFound("ফার্মেসির তথ্য খুঁজে পাওয়া যায়নি।")
  }
}

export async function getPharmacyBySlug(db: Database, slug: string) {
  return getPublishedFacilityBySlugOrId(db, { slug }, "pharmacy")
}
