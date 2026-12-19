import type { BloodBankServiceFeeItem } from "@arogdisha/contracts"
import { and, asc, eq, isNull, not } from "drizzle-orm"

import type { Database } from "../../db"
import {
  bloodBankServices,
  healthcareFacilities,
  informationSources,
} from "../../db/schema"
import { ApiError } from "../../utils/apiError"
import { publicVerifiedAmount } from "../../utils/public-verified-amount"
import {
  getPublishedFacilityBySlugOrId,
  isRecordStale,
} from "../facilities/facilities.service"

export async function assertPublishedBloodBankExists(
  db: Database,
  facilityId: string,
): Promise<void> {
  const [row] = await db
    .select({ id: healthcareFacilities.id })
    .from(healthcareFacilities)
    .where(
      and(
        eq(healthcareFacilities.id, facilityId),
        eq(healthcareFacilities.facilityType, "blood_bank"),
        eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
        not(healthcareFacilities.isSample),
        isNull(healthcareFacilities.deletedAt),
      ),
    )
    .limit(1)

  if (!row) {
    throw ApiError.notFound("ব্লাড ব্যাংকের তথ্য খুঁজে পাওয়া যায়নি।")
  }
}

export async function getBloodBankBySlug(db: Database, slug: string) {
  return getPublishedFacilityBySlugOrId(db, { slug }, "blood_bank")
}

export async function listBloodBankFees(
  db: Database,
  facilityId: string,
): Promise<BloodBankServiceFeeItem[]> {
  await assertPublishedBloodBankExists(db, facilityId)

  const rows = await db
    .select({
      id: bloodBankServices.id,
      serviceName: bloodBankServices.serviceName,
      serviceFeeBdt: publicVerifiedAmount(
        bloodBankServices.serviceFeeBdt,
        bloodBankServices.sourceId,
        bloodBankServices.lastVerifiedAt,
        bloodBankServices.verificationStatus,
      ),
      sourceName: informationSources.name,
      lastVerifiedAt: bloodBankServices.lastVerifiedAt,
    })
    .from(bloodBankServices)
    .leftJoin(
      informationSources,
      eq(bloodBankServices.sourceId, informationSources.id),
    )
    .where(
      and(
        eq(bloodBankServices.facilityId, facilityId),
        eq(bloodBankServices.facilityType, "blood_bank"),
      ),
    )
    .orderBy(asc(bloodBankServices.serviceName))

  return rows.map((row) => ({
    id: row.id,
    serviceName: row.serviceName,
    serviceFeeBdt: row.serviceFeeBdt ?? null,
    sourceName: row.sourceName ?? null,
    lastVerifiedAt: row.lastVerifiedAt
      ? row.lastVerifiedAt.toISOString()
      : null,
    isStale: isRecordStale(row.lastVerifiedAt),
  }))
}
