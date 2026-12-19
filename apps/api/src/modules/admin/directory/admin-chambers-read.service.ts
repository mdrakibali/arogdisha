import type { AdminChamberItem } from "@arogdisha/contracts"
import { and, asc, eq, exists, inArray, isNull, type SQL } from "drizzle-orm"

import type { Database } from "../../../db"
import {
  doctorChamberSlots,
  doctorChambers,
  doctors,
  healthcareFacilities,
  locations,
  upazilas,
} from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"

type Reader = Pick<Database, "select">

const chamberFields = {
  id: doctorChambers.id,
  doctorId: doctorChambers.doctorId,
  facilityId: doctorChambers.facilityId,
  facilityName: healthcareFacilities.name,
  chamberName: doctorChambers.chamberName,
  upazilaId: doctorChambers.upazilaId,
  upazilaSlug: upazilas.slug,
  upazilaName: upazilas.name,
  address: locations.address,
  serialPhone: doctorChambers.serialPhone,
  visitFeeBdt: doctorChambers.visitFeeBdt,
  isPrimary: doctorChambers.isPrimary,
  isActive: doctorChambers.isActive,
  sourceId: doctorChambers.sourceId,
  lastVerifiedAt: doctorChambers.lastVerifiedAt,
  version: doctorChambers.version,
  createdAt: doctorChambers.createdAt,
  updatedAt: doctorChambers.updatedAt,
}

/** Reads chambers matching `where`, each with its weekly slots. */
export async function readAdminChambers(
  db: Reader,
  where: SQL | undefined,
): Promise<AdminChamberItem[]> {
  const rows = await db
    .select(chamberFields)
    .from(doctorChambers)
    .innerJoin(upazilas, eq(doctorChambers.upazilaId, upazilas.id))
    .leftJoin(locations, eq(doctorChambers.locationId, locations.id))
    .leftJoin(
      healthcareFacilities,
      eq(doctorChambers.facilityId, healthcareFacilities.id),
    )
    .where(where)
    .orderBy(asc(doctorChambers.createdAt), asc(doctorChambers.id))
  if (rows.length === 0) return []

  const slotRows = await db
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
      inArray(
        doctorChamberSlots.chamberId,
        rows.map((row) => row.id),
      ),
    )
    .orderBy(
      asc(doctorChamberSlots.weekday),
      asc(doctorChamberSlots.startTimeDhaka),
    )

  return rows.map((row) => ({
    id: row.id,
    doctorId: row.doctorId,
    facilityId: row.facilityId,
    facilityName: row.facilityName,
    chamberName: row.chamberName,
    upazilaId: row.upazilaId,
    upazilaSlug: row.upazilaSlug,
    upazilaName: row.upazilaName,
    address: row.address,
    serialPhone: row.serialPhone,
    visitFeeBdt: row.visitFeeBdt,
    isPrimary: row.isPrimary,
    isActive: row.isActive,
    sourceId: row.sourceId,
    lastVerifiedAt: row.lastVerifiedAt?.toISOString() ?? null,
    version: row.version,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    slots: slotRows
      .filter((slot) => slot.chamberId === row.id)
      .map((slot) => ({
        id: slot.id,
        weekday: slot.weekday,
        startTimeDhaka: slot.startTimeDhaka,
        endTimeDhaka: slot.endTimeDhaka,
        isActive: slot.isActive,
      })),
  }))
}

export function listDoctorChambers(db: Reader, doctorId: string) {
  return readAdminChambers(db, eq(doctorChambers.doctorId, doctorId))
}

/** Reads one chamber that belongs to a non-deleted doctor. */
export async function getAdminChamber(
  db: Reader,
  chamberId: string,
): Promise<AdminChamberItem> {
  const [chamber] = await readAdminChambers(
    db,
    and(
      eq(doctorChambers.id, chamberId),
      exists(
        db
          .select({ id: doctors.id })
          .from(doctors)
          .where(
            and(
              eq(doctors.id, doctorChambers.doctorId),
              isNull(doctors.deletedAt),
            ),
          ),
      ),
    ),
  )
  if (!chamber) throw ApiError.notFound("চেম্বার খুঁজে পাওয়া যায়নি।")
  return chamber
}
