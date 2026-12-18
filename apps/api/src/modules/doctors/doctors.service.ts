import { WEEKDAY_LABEL_BN, type Weekday } from "@arogdisha/contracts"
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
  informationSources,
  locations,
  reviews,
  specialties,
  upazilas,
} from "../../db/schema"
import { ApiError } from "../../utils/apiError"
import { buildPaginationMeta, getPaginationParams } from "../../utils/paginate"
import { normalizeSearchQuery, resolveSortColumn } from "../../utils/query"
import type { DoctorListQuery } from "./doctors.validation"

const DOCTOR_SORT_COLUMNS = {
  name: doctors.fullName,
  createdAt: doctors.createdAt,
} as const

export async function listDoctorChambers(db: Database, doctorId: string) {
  const chambers = await db
    .select({
      id: doctorChambers.id,
      chamberName: doctorChambers.chamberName,
      facilityId: doctorChambers.facilityId,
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

  if (chambers.length === 0) {
    return []
  }

  const chamberIds = chambers.map((ch) => ch.id)
  const slots = await db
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

  const slotsByChamber = new Map<
    string,
    Array<(typeof slots)[number] & { weekdayLabelBn: string }>
  >()
  for (const slot of slots) {
    const existing = slotsByChamber.get(slot.chamberId) ?? []
    existing.push({
      ...slot,
      weekdayLabelBn: WEEKDAY_LABEL_BN[slot.weekday as Weekday],
    })
    slotsByChamber.set(slot.chamberId, existing)
  }

  return chambers.map((ch) => ({
    id: ch.id,
    chamberName: ch.chamberName,
    facilityId: ch.facilityId ?? null,
    upazilaName: ch.upazilaName,
    upazilaSlug: ch.upazilaSlug,
    address: ch.address ?? null,
    googleMapsUrl: ch.googleMapsUrl ?? null,
    serialPhone: ch.serialPhone ?? null,
    visitFeeBdt: ch.visitFeeBdt ?? null,
    isPrimary: ch.isPrimary,
    slots: slotsByChamber.get(ch.id) ?? [],
    sourceName: ch.sourceName ?? null,
    lastVerifiedAt: ch.lastVerifiedAt?.toISOString() ?? null,
  }))
}

export async function listPublishedDoctors(
  db: Database,
  query: Partial<DoctorListQuery>,
) {
  const { page, limit, offset } = getPaginationParams(query)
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
    conditions.push(exists(db.select({ one: sql`1` }).from(doctorChambers).where(and(...chamberConds))))
  }

  const whereClause = and(...conditions)
  const sortCol = resolveSortColumn(query.sort, DOCTOR_SORT_COLUMNS, "name")
  const orderExpr = query.order === "desc" ? desc(sortCol) : asc(sortCol)

  const [countRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(doctors)
    .where(whereClause)

  const total = countRow?.count ?? 0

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

  if (rows.length === 0) {
    return { items: [], meta: buildPaginationMeta(total, page, limit) }
  }

  const doctorIds = rows.map((r) => r.id)
  const specLinks = await db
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

  const specsByDoctor = new Map<string, Array<Omit<(typeof specLinks)[number], "doctorId">>>()
  for (const link of specLinks) {
    const list = specsByDoctor.get(link.doctorId) ?? []
    list.push({ id: link.id, slug: link.slug, name: link.name, iconName: link.iconName })
    specsByDoctor.set(link.doctorId, list)
  }

  return {
    items: rows.map((doc) => ({
      ...doc,
      specialties: specsByDoctor.get(doc.id) ?? [],
    })),
    meta: buildPaginationMeta(total, page, limit),
  }
}

export async function getPublishedDoctorBySlug(db: Database, slug: string) {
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

  if (!doc) {
    throw ApiError.notFound("ডাক্তারের তথ্য খুঁজে পাওয়া যায়নি।")
  }

  const [docSpecs, chambers, approvedReviews] = await Promise.all([
    db
      .select({
        id: specialties.id,
        slug: specialties.slug,
        name: specialties.name,
        iconName: specialties.iconName,
      })
      .from(doctorSpecialties)
      .innerJoin(specialties, eq(doctorSpecialties.specialtyId, specialties.id))
      .where(eq(doctorSpecialties.doctorId, doc.id)),
    listDoctorChambers(db, doc.id),
    db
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
          eq(reviews.targetId, doc.id),
          eq(reviews.status, "APPROVED"),
          isNull(reviews.deletedAt),
        ),
      )
      .orderBy(desc(reviews.publishedAt))
      .limit(20),
  ])

  return {
    ...doc,
    specialties: docSpecs,
    chambers,
    approvedReviews: approvedReviews.map((rev) => ({
      id: rev.id,
      rating: rev.rating,
      visitContext: rev.visitContext ?? null,
      comment: rev.comment ?? rev.fallbackComment,
      publishedAt: rev.publishedAt?.toISOString() ?? null,
    })),
  }
}
