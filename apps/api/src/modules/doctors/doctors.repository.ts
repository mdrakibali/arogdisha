import type { DoctorListQuery } from "@arogdisha/contracts"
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

import type { Database } from "../../db"
import {
  doctorChamberSlots,
  doctorChambers,
  doctors,
  doctorSpecialties,
  reviews,
  specialties,
  upazilas,
} from "../../db/schema"
import { normalizeSearchQuery, resolveSortColumn } from "../../utils/query"
import { soundsLike } from "../../utils/sound-match"
import { escapeLikePattern } from "../../utils/like"
import { publicChamberFacility } from "./chambers.repository"

const DOCTOR_SORT_COLUMNS = {
  name: doctors.fullName,
  createdAt: doctors.createdAt,
} as const

export function buildPublishedDoctorWhere(
  db: Database,
  query: Partial<DoctorListQuery>,
): SQL | undefined {
  const search = normalizeSearchQuery(query.q)
  const conditions: SQL[] = [
    eq(doctors.publicationStatus, "PUBLISHED"),
    isNull(doctors.deletedAt),
  ]

  if (search) {
    const pattern = `%${escapeLikePattern(search)}%`
    conditions.push(
      or(
        ilike(doctors.fullName, pattern),
        ilike(doctors.degrees, pattern),
        ilike(doctors.workplace, pattern),
        soundsLike(doctors.fullName, search),
        exists(
          db
            .select({ one: sql`1` })
            .from(doctorSpecialties)
            .innerJoin(
              specialties,
              eq(doctorSpecialties.specialtyId, specialties.id),
            )
            .where(
              and(
                eq(doctorSpecialties.doctorId, doctors.id),
                or(
                  ilike(specialties.name, pattern),
                  soundsLike(specialties.name, search),
                ),
                isNull(specialties.archivedAt),
              ),
            ),
        ),
      )!,
    )
  }

  if (query.specialty) {
    conditions.push(
      exists(
        db
          .select({ one: sql`1` })
          .from(doctorSpecialties)
          .innerJoin(
            specialties,
            eq(doctorSpecialties.specialtyId, specialties.id),
          )
          .where(
            and(
              eq(doctorSpecialties.doctorId, doctors.id),
              eq(specialties.slug, query.specialty),
              isNull(specialties.archivedAt),
            ),
          ),
      ),
    )
  }

  if (query.upazila || query.facilityId || query.day) {
    const chamberConds: SQL[] = [
      eq(doctorChambers.doctorId, doctors.id),
      eq(doctorChambers.isActive, true),
      publicChamberFacility(db),
    ]
    if (query.facilityId) {
      chamberConds.push(eq(doctorChambers.facilityId, query.facilityId))
    }
    if (query.upazila) {
      chamberConds.push(
        exists(
          db
            .select({ one: sql`1` })
            .from(upazilas)
            .where(
              and(
                eq(upazilas.id, doctorChambers.upazilaId),
                eq(upazilas.slug, query.upazila),
              ),
            ),
        ),
      )
    }
    if (query.day) {
      chamberConds.push(
        exists(
          db
            .select({ one: sql`1` })
            .from(doctorChamberSlots)
            .where(
              and(
                eq(doctorChamberSlots.chamberId, doctorChambers.id),
                eq(doctorChamberSlots.weekday, query.day),
                eq(doctorChamberSlots.isActive, true),
              ),
            ),
        ),
      )
    }
    conditions.push(
      exists(
        db
          .select({ one: sql`1` })
          .from(doctorChambers)
          .where(and(...chamberConds)),
      ),
    )
  }

  return and(...conditions)
}

export async function queryPublishedDoctorsPage(
  db: Database,
  query: Partial<DoctorListQuery>,
  limit: number,
  offset: number,
) {
  const whereClause = buildPublishedDoctorWhere(db, query)
  const sortCol = resolveSortColumn(query.sort, DOCTOR_SORT_COLUMNS, "name")
  const orderExpr = query.order === "desc" ? desc(sortCol) : asc(sortCol)

  const [countRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(doctors)
    .where(whereClause)

  const rows = await db
    .select({
      id: doctors.id,
      slug: doctors.slug,
      fullName: doctors.fullName,
      degrees: doctors.degrees,
      bmdcRegistration: doctors.bmdcRegistration,
      workplace: doctors.workplace,
      publicationStatus: doctors.publicationStatus,
      verificationStatus: doctors.verificationStatus,
      imageAlt: doctors.imageAlt,
      photoFileId: doctors.photoFileId,
    })
    .from(doctors)
    .where(whereClause)
    .orderBy(orderExpr, asc(doctors.id))
    .limit(limit)
    .offset(offset)

  return { total: countRow?.count ?? 0, rows }
}

export async function findSpecialtiesByDoctorIds(
  db: Database,
  doctorIds: string[],
) {
  return db
    .select({
      doctorId: doctorSpecialties.doctorId,
      id: specialties.id,
      slug: specialties.slug,
      name: specialties.name,
      iconName: specialties.iconName,
    })
    .from(doctorSpecialties)
    .innerJoin(
      specialties,
      and(
        eq(doctorSpecialties.specialtyId, specialties.id),
        isNull(specialties.archivedAt),
      ),
    )
    .where(inArray(doctorSpecialties.doctorId, doctorIds))
}

export async function findPublishedDoctorBySlug(db: Database, slug: string) {
  const [doc] = await db
    .select({
      id: doctors.id,
      slug: doctors.slug,
      fullName: doctors.fullName,
      degrees: doctors.degrees,
      bmdcRegistration: doctors.bmdcRegistration,
      workplace: doctors.workplace,
      publicationStatus: doctors.publicationStatus,
      verificationStatus: doctors.verificationStatus,
      imageAlt: doctors.imageAlt,
      photoFileId: doctors.photoFileId,
    })
    .from(doctors)
    .where(
      and(
        eq(doctors.slug, slug),
        eq(doctors.publicationStatus, "PUBLISHED"),
        isNull(doctors.deletedAt),
      ),
    )
    .limit(1)
  return doc
}

export async function doctorIsPublished(db: Database, doctorId: string) {
  const [row] = await db
    .select({ id: doctors.id })
    .from(doctors)
    .where(
      and(
        eq(doctors.id, doctorId),
        eq(doctors.publicationStatus, "PUBLISHED"),
        isNull(doctors.deletedAt),
      ),
    )
    .limit(1)
  return Boolean(row)
}

export async function findApprovedDoctorReviewStats(
  db: Database,
  doctorIds: string[],
) {
  if (doctorIds.length === 0) return []
  return db
    .select({
      doctorId: reviews.targetId,
      count: sql<number>`cast(count(*) as int)`,
      average: sql<
        number | null
      >`round(avg(${reviews.rating})::numeric, 1)::float8`,
    })
    .from(reviews)
    .where(
      and(
        eq(reviews.targetType, "doctor"),
        inArray(reviews.targetId, doctorIds),
        eq(reviews.status, "APPROVED"),
        isNull(reviews.deletedAt),
      ),
    )
    .groupBy(reviews.targetId)
}

export async function findApprovedDoctorReviews(
  db: Database,
  doctorId: string,
) {
  return db
    .select({
      id: reviews.id,
      rating: reviews.rating,
      visitContext: reviews.visitContext,
      comment: reviews.redactedComment,
      fallbackComment: reviews.comment,
      publishedAt: reviews.publishedAt,
    })
    .from(reviews)
    .where(
      and(
        eq(reviews.targetType, "doctor"),
        eq(reviews.targetId, doctorId),
        eq(reviews.status, "APPROVED"),
        isNull(reviews.deletedAt),
      ),
    )
    .orderBy(desc(reviews.publishedAt))
    .limit(20)
}
