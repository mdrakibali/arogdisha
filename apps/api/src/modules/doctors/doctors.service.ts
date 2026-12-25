import { WEEKDAY_LABEL_BN, type DoctorListQuery } from "@arogdisha/contracts"

import type { Database } from "../../db"
import { ApiError } from "../../utils/apiError"
import { buildPaginationMeta, getPaginationParams } from "../../utils/paginate"
import { publicMediaPath } from "../../utils/public-media"
import { isRecordStale } from "../facilities/facilities.service"
import {
  findActiveChambersByDoctorId,
  findActiveSlotsByChamberIds,
} from "./chambers.repository"
import {
  doctorIsPublished,
  findApprovedDoctorReviews,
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
  const chambers = await findActiveChambersByDoctorId(db, doctorId)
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

  const specLinks = await findSpecialtiesByDoctorIds(
    db,
    rows.map((r) => r.id),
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
      specialties: specsByDoctor.get(doc.id) ?? [],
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
