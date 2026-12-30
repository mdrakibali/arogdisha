import type {
  SavedEntityType,
  SavedItem,
  SavedItemInput,
} from "@arogdisha/contracts"
import { and, desc, eq, inArray, isNull, sql } from "drizzle-orm"

import type { Database } from "../../db"
import {
  doctors,
  healthcareFacilities,
  savedItems,
  upazilas,
} from "../../db/schema"
import { ApiError } from "../../utils/apiError"
import { findActiveChambersByDoctorIds } from "../doctors/chambers.repository"

const MAX_SAVED = 200

async function findPublicDoctors(db: Database, ids: string[]) {
  if (ids.length === 0) return []
  const [rows, chambers] = await Promise.all([
    db
      .select({
        id: doctors.id,
        slug: doctors.slug,
        title: doctors.fullName,
        detail: doctors.degrees,
      })
      .from(doctors)
      .where(
        and(
          inArray(doctors.id, ids),
          eq(doctors.publicationStatus, "PUBLISHED"),
          isNull(doctors.deletedAt),
        ),
      ),
    findActiveChambersByDoctorIds(db, ids),
  ])
  return rows.map((row) => ({
    ...row,
    phone:
      chambers.find((item) => item.doctorId === row.id && item.serialPhone)
        ?.serialPhone ?? null,
  }))
}

function findPublicFacilities(db: Database, ids: string[]) {
  if (ids.length === 0) return []
  return db
    .select({
      id: healthcareFacilities.id,
      entityType: healthcareFacilities.facilityType,
      slug: healthcareFacilities.slug,
      title: healthcareFacilities.name,
      detail: upazilas.name,
      phone: healthcareFacilities.phonePrimary,
    })
    .from(healthcareFacilities)
    .innerJoin(upazilas, eq(healthcareFacilities.upazilaId, upazilas.id))
    .where(
      and(
        inArray(healthcareFacilities.id, ids),
        eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
        isNull(healthcareFacilities.deletedAt),
      ),
    )
}

export async function listMySavedItems(
  db: Database,
  userId: string,
): Promise<SavedItem[]> {
  const saved = await db
    .select()
    .from(savedItems)
    .where(eq(savedItems.userId, userId))
    .orderBy(desc(savedItems.createdAt))
    .limit(MAX_SAVED)
  const idsOf = (doctor: boolean) =>
    saved
      .filter((item) => (item.entityType === "doctor") === doctor)
      .map((item) => item.entityId)
  const [people, places] = await Promise.all([
    findPublicDoctors(db, idsOf(true)),
    findPublicFacilities(db, idsOf(false)),
  ])
  const found = new Map<string, Omit<SavedItem, "entityType" | "entityId">>()
  for (const { id, ...item } of people) found.set(`doctor:${id}`, item)
  for (const { id, entityType, ...item } of places)
    found.set(`${entityType}:${id}`, item)

  // A record that is no longer public simply drops out of the list.
  return saved.flatMap(({ entityType, entityId }) => {
    const item = found.get(`${entityType}:${entityId}`)
    return item ? [{ entityType, entityId, ...item }] : []
  })
}

export async function saveItem(
  db: Database,
  userId: string,
  { entityType, entityId }: SavedItemInput,
) {
  const exists =
    entityType === "doctor"
      ? (await findPublicDoctors(db, [entityId])).length > 0
      : (await findPublicFacilities(db, [entityId])).some(
          (item) => item.entityType === entityType,
        )
  if (!exists) throw ApiError.notFound("তথ্যটি খুঁজে পাওয়া যায়নি।")
  const [count] = await db
    .select({ total: sql<number>`cast(count(*) as int)` })
    .from(savedItems)
    .where(eq(savedItems.userId, userId))
  if ((count?.total ?? 0) >= MAX_SAVED)
    throw ApiError.conflict("২০০টির বেশি সেভ করা যায় না। পুরোনো কিছু সরিয়ে দিন।")
  await db
    .insert(savedItems)
    .values({ userId, entityType, entityId })
    .onConflictDoNothing()
}

export async function removeSavedItem(
  db: Database,
  userId: string,
  entityType: SavedEntityType,
  entityId: string,
) {
  await db
    .delete(savedItems)
    .where(
      and(
        eq(savedItems.userId, userId),
        eq(savedItems.entityType, entityType),
        eq(savedItems.entityId, entityId),
      ),
    )
}
