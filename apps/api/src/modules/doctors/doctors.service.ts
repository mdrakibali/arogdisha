import {
  WEEKDAY_LABEL_BN,
  type DoctorListQuery,
  type DoctorSummary,
} from "@arogdisha/contracts"

import type { Database } from "../../db"
import { ApiError } from "../../utils/apiError"
import { buildPaginationMeta, getPaginationParams } from "../../utils/paginate"
import { publicMediaPath } from "../../utils/public-media"
import { isRecordStale } from "../facilities/facilities.service"
import {
  findActiveChambersByDoctorIds,
  findActiveSlotsByChamberIds,
} from "./chambers.repository"
import {
  doctorIsPublished,
  findApprovedDoctorReviews,
  findApprovedDoctorReviewStats,
  findPublishedDoctorBySlug,
  findSpecialtiesByDoctorIds,
  queryPublishedDoctorsPage,
} from "./doctors.repository"

export async function listPublishedDoctorChambers(
  db: Database,
  doctorId: string,
) {
  if (!(await doctorIsPublished(db, doctorId))) {
    throw ApiError.notFound("ডাক্তারের তথ্য খুঁজে পাওয়া যায়নি।")
  }
  return listDoctorChambers(db, doctorId)
}

export async function listDoctorChambers(db: Database, doctorId: string) {
  const chambers = await findActiveChambersByDoctorIds(db, [doctorId])
  if (chambers.length === 0) return []

  const slots = await findActiveSlotsByChamberIds(
    db,
    chambers.map((ch) => ch.id),
  )

  const slotsByChamber = new Map<
    string,
    Array<(typeof slots)[number] & { weekdayLabelBn: string }>
  >()
  for (const slot of slots) {
    const existing = slotsByChamber.get(slot.chamberId) ?? []
    existing.push({
      ...slot,
      weekdayLabelBn: WEEKDAY_LABEL_BN[slot.weekday],
    })
    slotsByChamber.set(slot.chamberId, existing)
  }

  return chambers.map((ch) => ({
    id: ch.id,
    chamberName: ch.chamberName,
    facilityId: ch.facilityId ?? null,
    facility:
      ch.facilityId && ch.facilitySlug && ch.facilityName && ch.facilityType
        ? {
            id: ch.facilityId,
            slug: ch.facilitySlug,
            latitude: ch.latitude,
            longitude: ch.longitude,
            name: ch.facilityName,
            facilityType: ch.facilityType,
          }
        : null,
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
    isStale: isRecordStale(ch.lastVerifiedAt),
  }))
}

/** The first chamber of each doctor, with its times, for list cards. */
async function findMainChambers(db: Database, doctorIds: string[]) {
  const chambers = await findActiveChambersByDoctorIds(db, doctorIds)
  const main = new Map<string, NonNullable<DoctorSummary["mainChamber"]>>()
  if (chambers.length === 0) return main

  const slots = await findActiveSlotsByChamberIds(
    db,
    chambers.map((chamber) => chamber.id),
  )
  for (const chamber of chambers) {
    const known = main.get(chamber.doctorId)
    if (known) {
      known.otherChambers += 1
      continue
    }
    main.set(chamber.doctorId, {
      name: chamber.facilityName ?? chamber.chamberName,
      serialPhone: chamber.serialPhone,
      visitFeeBdt: chamber.visitFeeBdt,
      slots: slots.filter((slot) => slot.chamberId === chamber.id),
      otherChambers: 0,
    })
  }
  return main
}

export async function listPublishedDoctors(
  db: Database,
  query: Partial<DoctorListQuery>,
) {
  const { page, limit, offset } = getPaginationParams(query)
  const { total, rows } = await queryPublishedDoctorsPage(
    db,
    query,
    limit,
    offset,
  )

  if (rows.length === 0) {
    return { items: [], meta: buildPaginationMeta(total, page, limit) }
  }

  const ids = rows.map((row) => row.id)
  const [specLinks, mainChambers, reviewStatRows] = await Promise.all([
    findSpecialtiesByDoctorIds(db, ids),
    findMainChambers(db, ids),
    findApprovedDoctorReviewStats(db, ids),
  ])

  const reviewStatsByDoctor = new Map(
    reviewStatRows.map((stat) => [
      stat.doctorId,
      { count: stat.count, average: stat.average },
    ]),
  )

  const specsByDoctor = new Map<
    string,
    Array<Omit<(typeof specLinks)[number], "doctorId">>
  >()
  for (const link of specLinks) {
    const list = specsByDoctor.get(link.doctorId) ?? []
    list.push({
      id: link.id,
      slug: link.slug,
      name: link.name,
      iconName: link.iconName,
    })
    specsByDoctor.set(link.doctorId, list)
  }

  return {
    items: rows.map(({ photoFileId, ...doc }) => ({
      ...doc,
      imageUrl: publicMediaPath(photoFileId),
      reviewStats: reviewStatsByDoctor.get(doc.id) ?? {
        count: 0,
        average: null,
      },
      specialties: specsByDoctor.get(doc.id) ?? [],
      mainChamber: mainChambers.get(doc.id) ?? null,
    })),
    meta: buildPaginationMeta(total, page, limit),
  }
}

export async function getPublishedDoctorBySlug(db: Database, slug: string) {
  const doc = await findPublishedDoctorBySlug(db, slug)
  if (!doc) {
    throw ApiError.notFound("ডাক্তারের তথ্য খুঁজে পাওয়া যায়নি।")
  }

  const [docSpecs, chambers, approvedReviews] = await Promise.all([
    findSpecialtiesByDoctorIds(db, [doc.id]).then((links) =>
      links.map(({ id, slug: specSlug, name, iconName }) => ({
        id,
        slug: specSlug,
        name,
        iconName,
      })),
    ),
    listDoctorChambers(db, doc.id),
    findApprovedDoctorReviews(db, doc.id),
  ])

  const { photoFileId, ...profile } = doc
  return {
    ...profile,
    imageUrl: publicMediaPath(photoFileId),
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
