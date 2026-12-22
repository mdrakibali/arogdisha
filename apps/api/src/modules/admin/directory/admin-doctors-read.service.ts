import type {
  AdminDoctorDetail,
  AdminDoctorListItem,
  AdminDoctorListQuery,
} from "@arogdisha/contracts"
import {
  and,
  asc,
  desc,
  eq,
  exists,
  ilike,
  inArray,
  isNull,
  or,
  sql,
  type SQL,
} from "drizzle-orm"

import type { Database } from "../../../db"
import {
  doctorChambers,
  doctorSpecialties,
  doctors,
  specialties,
  upazilas,
} from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"
import { containsPattern } from "../../../utils/like"
import {
  buildPaginationMeta,
  getPaginationParams,
} from "../../../utils/paginate"
import { listDoctorChambers } from "./admin-chambers-read.service"

type Reader = Pick<Database, "select">
type SpecialtyRef = AdminDoctorListItem["specialties"][number]

const doctorFields = {
  id: doctors.id,
  slug: doctors.slug,
  fullName: doctors.fullName,
  degrees: doctors.degrees,
  bmdcRegistration: doctors.bmdcRegistration,
  workplace: doctors.workplace,
  photoFileId: doctors.photoFileId,
  imageAlt: doctors.imageAlt,
  publicationStatus: doctors.publicationStatus,
  verificationStatus: doctors.verificationStatus,
  version: doctors.version,
  createdAt: doctors.createdAt,
  updatedAt: doctors.updatedAt,
}

type DoctorRow = Pick<typeof doctors.$inferSelect, keyof typeof doctorFields>

function toDoctorListItem(
  row: DoctorRow,
  specialtyRefs: SpecialtyRef[],
  activeChamberCount: number,
): AdminDoctorListItem {
  return {
    id: row.id,
    slug: row.slug,
    fullName: row.fullName,
    degrees: row.degrees,
    bmdcRegistration: row.bmdcRegistration,
    workplace: row.workplace,
    photoFileId: row.photoFileId,
    imageAlt: row.imageAlt,
    publicationStatus: row.publicationStatus,
    verificationStatus: row.verificationStatus,
    version: row.version,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    specialties: specialtyRefs,
    activeChamberCount,
  }
}

async function loadSpecialties(db: Reader, doctorIds: string[]) {
  const rows = await db
    .select({
      doctorId: doctorSpecialties.doctorId,
      id: specialties.id,
      slug: specialties.slug,
      name: specialties.name,
    })
    .from(doctorSpecialties)
    .innerJoin(specialties, eq(doctorSpecialties.specialtyId, specialties.id))
    .where(inArray(doctorSpecialties.doctorId, doctorIds))
    .orderBy(asc(specialties.name))
  const byDoctor = new Map<string, SpecialtyRef[]>()
  for (const row of rows) {
    const list = byDoctor.get(row.doctorId) ?? []
    list.push({ id: row.id, slug: row.slug, name: row.name })
    byDoctor.set(row.doctorId, list)
  }
  return byDoctor
}

async function loadActiveChamberCounts(db: Reader, doctorIds: string[]) {
  const rows = await db
    .select({
      doctorId: doctorChambers.doctorId,
      count: sql<number>`cast(count(*) as int)`,
    })
    .from(doctorChambers)
    .where(
      and(
        inArray(doctorChambers.doctorId, doctorIds),
        eq(doctorChambers.isActive, true),
      ),
    )
    .groupBy(doctorChambers.doctorId)
  return new Map(rows.map((row) => [row.doctorId, Number(row.count)]))
}

export async function listAdminDoctors(
  db: Database,
  query: Partial<AdminDoctorListQuery>,
) {
  const { page, limit, offset } = getPaginationParams(query)
  const conditions: SQL[] = [isNull(doctors.deletedAt)]
  const pattern = containsPattern(query.q)
  if (pattern) {
    const search = or(
      ilike(doctors.fullName, pattern),
      ilike(doctors.bmdcRegistration, pattern),
      ilike(doctors.workplace, pattern),
      exists(
        db
          .select({ id: specialties.id })
          .from(doctorSpecialties)
          .innerJoin(
            specialties,
            eq(doctorSpecialties.specialtyId, specialties.id),
          )
          .where(
            and(
              eq(doctorSpecialties.doctorId, doctors.id),
              isNull(specialties.archivedAt),
              ilike(specialties.name, pattern),
            ),
          ),
      ),
    )
    if (search) conditions.push(search)
  }
  if (query.publicationStatus) {
    conditions.push(eq(doctors.publicationStatus, query.publicationStatus))
  }
  if (query.verificationStatus) {
    conditions.push(eq(doctors.verificationStatus, query.verificationStatus))
  }
  if (query.upazila) {
    conditions.push(
      exists(
        db
          .select({ id: doctorChambers.id })
          .from(doctorChambers)
          .innerJoin(upazilas, eq(doctorChambers.upazilaId, upazilas.id))
          .where(
            and(
              eq(doctorChambers.doctorId, doctors.id),
              eq(doctorChambers.isActive, true),
              eq(upazilas.slug, query.upazila),
            ),
          ),
      ),
    )
  }
  if (query.slug) conditions.push(eq(doctors.slug, query.slug))
  if (query.specialtyId) {
    conditions.push(
      exists(
        db
          .select({ id: doctorSpecialties.doctorId })
          .from(doctorSpecialties)
          .where(
            and(
              eq(doctorSpecialties.doctorId, doctors.id),
              eq(doctorSpecialties.specialtyId, query.specialtyId),
            ),
          ),
      ),
    )
  }
  const whereClause = and(...conditions)

  const [countRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(doctors)
    .where(whereClause)

  const rows = await db
    .select(doctorFields)
    .from(doctors)
    .where(whereClause)
    .orderBy(desc(doctors.updatedAt), asc(doctors.id))
    .limit(limit)
    .offset(offset)

  const ids = rows.map((row) => row.id)
  const specialtyMap =
    ids.length > 0
      ? await loadSpecialties(db, ids)
      : new Map<string, SpecialtyRef[]>()
  const countMap =
    ids.length > 0
      ? await loadActiveChamberCounts(db, ids)
      : new Map<string, number>()

  return {
    items: rows.map((row) =>
      toDoctorListItem(
        row,
        specialtyMap.get(row.id) ?? [],
        countMap.get(row.id) ?? 0,
      ),
    ),
    meta: buildPaginationMeta(countRow?.count ?? 0, page, limit),
  }
}

/** Admin detail read: includes DRAFT/ARCHIVED-status doctors that are not soft-deleted. */
export async function getAdminDoctor(
  db: Database,
  doctorId: string,
): Promise<AdminDoctorDetail> {
  const [row] = await db
    .select(doctorFields)
    .from(doctors)
    .where(and(eq(doctors.id, doctorId), isNull(doctors.deletedAt)))
    .limit(1)
  if (!row) throw ApiError.notFound("ডাক্তারের তথ্য খুঁজে পাওয়া যায়নি।")

  const specialtyMap = await loadSpecialties(db, [doctorId])
  const chambers = await listDoctorChambers(db, doctorId)
  return {
    ...toDoctorListItem(
      row,
      specialtyMap.get(doctorId) ?? [],
      chambers.filter((chamber) => chamber.isActive).length,
    ),
    chambers,
  }
}
