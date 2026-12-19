import {
  and,
  asc,
  desc,
  eq,
  exists,
  inArray,
  isNotNull,
  isNull,
  or,
  sql,
  not,
} from "drizzle-orm"

import type { Database } from "../../db"
import {
  doctorChamberSlots,
  doctorChambers,
  healthcareFacilities,
  informationSources,
  locations,
  upazilas,
} from "../../db/schema"
import { publicVerifiedAmount } from "../../utils/public-verified-amount"

export const publicChamberFee = publicVerifiedAmount(
  doctorChambers.visitFeeBdt,
  doctorChambers.sourceId,
  doctorChambers.lastVerifiedAt,
  doctorChambers.verificationStatus,
)

export function publicChamberFacility(db: Database) {
  return or(
    isNull(doctorChambers.facilityId),
    exists(
      db
        .select({ one: sql`1` })
        .from(healthcareFacilities)
        .where(
          and(
            eq(healthcareFacilities.id, doctorChambers.facilityId),
            eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
            not(healthcareFacilities.isSample),
            isNull(healthcareFacilities.deletedAt),
          ),
        ),
    ),
  )!
}

export async function findActiveChambersByDoctorId(
  db: Database,
  doctorId: string,
) {
  return db
    .select({
      id: doctorChambers.id,
      chamberName: doctorChambers.chamberName,
      facilityId: doctorChambers.facilityId,
      facilitySlug: healthcareFacilities.slug,
      facilityName: healthcareFacilities.name,
      facilityType: healthcareFacilities.facilityType,
      serialPhone: doctorChambers.serialPhone,
      visitFeeBdt: publicChamberFee,
      isPrimary: doctorChambers.isPrimary,
      lastVerifiedAt: doctorChambers.lastVerifiedAt,
      upazilaName: upazilas.name,
      upazilaSlug: upazilas.slug,
      address: locations.address,
      googleMapsUrl: locations.googleMapsUrl,
      sourceName: informationSources.name,
    })
    .from(doctorChambers)
    .innerJoin(upazilas, eq(doctorChambers.upazilaId, upazilas.id))
    .leftJoin(
      healthcareFacilities,
      and(
        eq(doctorChambers.facilityId, healthcareFacilities.id),
        eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
        not(healthcareFacilities.isSample),
        isNull(healthcareFacilities.deletedAt),
      ),
    )
    .leftJoin(locations, eq(doctorChambers.locationId, locations.id))
    .leftJoin(
      informationSources,
      eq(doctorChambers.sourceId, informationSources.id),
    )
    .where(
      and(
        eq(doctorChambers.doctorId, doctorId),
        eq(doctorChambers.isActive, true),
        or(
          isNull(doctorChambers.facilityId),
          isNotNull(healthcareFacilities.id),
        ),
      ),
    )
    .orderBy(desc(doctorChambers.isPrimary), asc(doctorChambers.chamberName))
}

export async function findActiveSlotsByChamberIds(
  db: Database,
  chamberIds: string[],
) {
  return db
    .select({
      id: doctorChamberSlots.id,
      chamberId: doctorChamberSlots.chamberId,
      weekday: doctorChamberSlots.weekday,
      startTimeDhaka: doctorChamberSlots.startTimeDhaka,
      endTimeDhaka: doctorChamberSlots.endTimeDhaka,
      isActive: doctorChamberSlots.isActive,
    })
    .from(doctorChamberSlots)
    .where(
      and(
        inArray(doctorChamberSlots.chamberId, chamberIds),
        eq(doctorChamberSlots.isActive, true),
      ),
    )
    .orderBy(
      asc(doctorChamberSlots.weekday),
      asc(doctorChamberSlots.startTimeDhaka),
    )
}
