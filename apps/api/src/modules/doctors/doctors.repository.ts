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
  healthcareFacilities,
  informationSources,
  locations,
  reviews,
  specialties,
  upazilas,
} from "../../db/schema"
import { normalizeSearchQuery, resolveSortColumn } from "../../utils/query"
import type { DoctorListQuery } from "./doctors.validation"

const DOCTOR_SORT_COLUMNS = {
  name: doctors.fullName,
  createdAt: doctors.createdAt,
} as const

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
      visitFeeBdt: doctorChambers.visitFeeBdt,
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
}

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
    const pattern = `%${search}%`
    conditions.push(
      or(
        ilike(doctors.fullName, pattern),
        ilike(doctors.degrees, pattern),
        ilike(doctors.workplace, pattern),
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
            ),
          ),
      ),
    )
  }

  if (query.upazila || query.facilityId || query.day) {
    const chamberConds: SQL[] = [
      eq(doctorChambers.doctorId, doctors.id),
      eq(doctorChambers.isActive, true),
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
    .innerJoin(specialties, eq(doctorSpecialties.specialtyId, specialties.id))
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
