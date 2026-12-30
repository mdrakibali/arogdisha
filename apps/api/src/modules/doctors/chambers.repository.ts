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
import { publicChamberFee } from "../../utils/public-verified-amount"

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
            isNull(healthcareFacilities.deletedAt),
          ),
        ),
    ),
  )!
}

export async function findActiveChambersByDoctorIds(
  db: Database,
  doctorIds: string[],
) {
  return db
    .select({
      id: doctorChambers.id,
      doctorId: doctorChambers.doctorId,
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
      latitude: sql<
        string | null
      >`case when ${doctorChambers.locationId} is null or ${doctorChambers.locationId} = ${healthcareFacilities.locationId} then ${locations.latitude} end`,
      longitude: sql<
        string | null
      >`case when ${doctorChambers.locationId} is null or ${doctorChambers.locationId} = ${healthcareFacilities.locationId} then ${locations.longitude} end`,
      sourceName: informationSources.name,
    })
    .from(doctorChambers)
    .innerJoin(upazilas, eq(doctorChambers.upazilaId, upazilas.id))
    .leftJoin(
      healthcareFacilities,
      and(
        eq(doctorChambers.facilityId, healthcareFacilities.id),
        eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
        isNull(healthcareFacilities.deletedAt),
      ),
    )
    .leftJoin(
      locations,
      eq(
        locations.id,
        sql`coalesce(${doctorChambers.locationId}, ${healthcareFacilities.locationId})`,
      ),
    )
    .leftJoin(
      informationSources,
      eq(doctorChambers.sourceId, informationSources.id),
    )
    .where(
      and(
        inArray(doctorChambers.doctorId, doctorIds),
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
