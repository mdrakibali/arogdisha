import {
  and,
  asc,
  desc,
  eq,
  ilike,
  isNull,
  or,
  sql,
  type SQL,
} from "drizzle-orm"

import type { Database } from "../../db"
import {
  doctorChambers,
  doctors,
  facilityServices,
  healthcareFacilities,
  informationSources,
  locations,
  testPrices,
  upazilas,
} from "../../db/schema"
import { ApiError } from "../../utils/apiError"
import { buildPaginationMeta, getPaginationParams } from "../../utils/paginate"
import { normalizeSearchQuery } from "../../utils/query"
import { soundsLike } from "../../utils/sound-match"
import { escapeLikePattern } from "../../utils/like"
import { publicMediaPath } from "../../utils/public-media"
import { publicTestPrice } from "../../utils/public-verified-amount"

const STALE_THRESHOLD_DAYS = 90

export function isRecordStale(lastVerifiedAt: Date | null): boolean {
  if (!lastVerifiedAt) {
    return true
  }
  const ageMs = Date.now() - lastVerifiedAt.getTime()
  return ageMs > STALE_THRESHOLD_DAYS * 24 * 60 * 60 * 1000
}

export async function listPublishedFacilities(
  db: Database,
  options: {
    facilityType: "hospital" | "clinic_diagnostic" | "blood_bank" | "pharmacy"
    upazilaSlug?: string
    q?: string
    page?: number
    limit?: number
  },
) {
  const { page, limit, offset } = getPaginationParams(options)
  const search = normalizeSearchQuery(options.q)

  const conditions: SQL[] = [
    eq(healthcareFacilities.facilityType, options.facilityType),
    eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
    isNull(healthcareFacilities.deletedAt),
  ]

  if (options.upazilaSlug) {
    conditions.push(eq(upazilas.slug, options.upazilaSlug))
  }

  if (search) {
    const pattern = `%${escapeLikePattern(search)}%`
    conditions.push(
      or(
        ilike(healthcareFacilities.name, pattern),
        ilike(healthcareFacilities.dghsCode, pattern),
        soundsLike(healthcareFacilities.name, search),
      )!,
    )
  }

  const whereClause = and(...conditions)

  const [countRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(healthcareFacilities)
    .innerJoin(upazilas, eq(healthcareFacilities.upazilaId, upazilas.id))
    .where(whereClause)

  const total = countRow?.count ?? 0

  const rows = await db
    .select({
      id: healthcareFacilities.id,
      slug: healthcareFacilities.slug,
      facilityType: healthcareFacilities.facilityType,
      name: healthcareFacilities.name,
      upazilaName: upazilas.name,
      upazilaSlug: upazilas.slug,
      latitude: locations.latitude,
      longitude: locations.longitude,
      googleMapsUrl: locations.googleMapsUrl,
      sourceName: informationSources.name,
      lastVerifiedAt: healthcareFacilities.lastVerifiedAt,
      verificationStatus: healthcareFacilities.verificationStatus,
      dghsCode: healthcareFacilities.dghsCode,
      phonePrimary: healthcareFacilities.phonePrimary,
      photoFileId: healthcareFacilities.photoFileId,
      address: locations.address,
      openingHours: healthcareFacilities.openingHours,
      doctorCount: sql<number>`(
        select cast(count(distinct ${doctors.id}) as int)
        from ${doctorChambers}
        inner join ${doctors} on ${doctors.id} = ${doctorChambers.doctorId}
        where ${doctorChambers.facilityId} = ${healthcareFacilities.id}
          and ${doctorChambers.isActive}
          and ${doctors.publicationStatus} = 'PUBLISHED'
          and ${doctors.deletedAt} is null
      )`,
      testCount: sql<number>`(
        select cast(count(distinct ${testPrices.testId}) as int)
        from ${testPrices}
        where ${testPrices.facilityId} = ${healthcareFacilities.id}
          and ${testPrices.archivedAt} is null
          and ${publicTestPrice} is not null
      )`,
    })
    .from(healthcareFacilities)
    .innerJoin(upazilas, eq(healthcareFacilities.upazilaId, upazilas.id))
    .leftJoin(locations, eq(healthcareFacilities.locationId, locations.id))
    .leftJoin(
      informationSources,
      eq(healthcareFacilities.sourceId, informationSources.id),
    )
    .where(whereClause)
    .orderBy(
      desc(healthcareFacilities.isPrimary),
      asc(healthcareFacilities.name),
      asc(healthcareFacilities.id),
    )
    .limit(limit)
    .offset(offset)

  return {
    items: rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      facilityType: row.facilityType,
      name: row.name,
      upazilaName: row.upazilaName,
      upazilaSlug: row.upazilaSlug,
      latitude: row.latitude ?? null,
      longitude: row.longitude ?? null,
      googleMapsUrl: row.googleMapsUrl ?? null,
      dghsCode: row.dghsCode ?? null,
      phonePrimary: row.phonePrimary ?? null,
      verificationStatus: row.verificationStatus,
      source: row.sourceName ?? "তথ্যসূত্র অপেক্ষমাণ",
      lastVerifiedAt: row.lastVerifiedAt?.toISOString() ?? null,
      isStale: isRecordStale(row.lastVerifiedAt),
      imageUrl: publicMediaPath(row.photoFileId),
      address: row.address ?? null,
      openingHours: row.openingHours ?? null,
      doctorCount: row.doctorCount,
      testCount: row.testCount,
    })),
    meta: buildPaginationMeta(total, page, limit),
  }
}

export async function getPublishedFacilityBySlugOrId(
  db: Database,
  identifier: { slug?: string; id?: string },
  facilityType?: "hospital" | "clinic_diagnostic" | "blood_bank" | "pharmacy",
) {
  const conditions: SQL[] = [
    eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
    isNull(healthcareFacilities.deletedAt),
  ]

  if (facilityType) {
    conditions.push(eq(healthcareFacilities.facilityType, facilityType))
  }
  if (identifier.slug) {
    conditions.push(eq(healthcareFacilities.slug, identifier.slug))
  } else if (identifier.id) {
    conditions.push(eq(healthcareFacilities.id, identifier.id))
  }

  const [row] = await db
    .select({
      id: healthcareFacilities.id,
      slug: healthcareFacilities.slug,
      facilityType: healthcareFacilities.facilityType,
      name: healthcareFacilities.name,
      overview: healthcareFacilities.overview,
      phonePrimary: healthcareFacilities.phonePrimary,
      phoneSecondary: healthcareFacilities.phoneSecondary,
      email: healthcareFacilities.email,
      openingHours: healthcareFacilities.openingHours,
      dghsCode: healthcareFacilities.dghsCode,
      licenseNo: healthcareFacilities.licenseNo,
      publicationStatus: healthcareFacilities.publicationStatus,
      verificationStatus: healthcareFacilities.verificationStatus,
      lastVerifiedAt: healthcareFacilities.lastVerifiedAt,
      upazilaName: upazilas.name,
      address: locations.address,
      latitude: locations.latitude,
      longitude: locations.longitude,
      googleMapsUrl: locations.googleMapsUrl,
      sourceName: informationSources.name,
      sourceUrl: informationSources.sourceUrl,
      photoFileId: healthcareFacilities.photoFileId,
    })
    .from(healthcareFacilities)
    .innerJoin(upazilas, eq(healthcareFacilities.upazilaId, upazilas.id))
    .leftJoin(locations, eq(healthcareFacilities.locationId, locations.id))
    .leftJoin(
      informationSources,
      eq(healthcareFacilities.sourceId, informationSources.id),
    )
    .where(and(...conditions))
    .limit(1)

  if (!row) {
    throw ApiError.notFound("প্রতিষ্ঠানের তথ্য খুঁজে পাওয়া যায়নি।")
  }

  return {
    id: row.id,
    slug: row.slug,
    facilityType: row.facilityType,
    name: row.name,
    overview: row.overview ?? null,
    upazilaName: row.upazilaName,
    location: row.address
      ? {
          address: row.address,
          latitude: row.latitude ?? null,
          longitude: row.longitude ?? null,
          googleMapsUrl: row.googleMapsUrl ?? null,
        }
      : null,
    phonePrimary: row.phonePrimary ?? null,
    phoneSecondary: row.phoneSecondary ?? null,
    email: row.email ?? null,
    openingHours: row.openingHours ?? null,
    dghsCode: row.dghsCode ?? null,
    licenseNo: row.licenseNo ?? null,
    publicationStatus: row.publicationStatus,
    verificationStatus: row.verificationStatus,
    sourceName: row.sourceName ?? null,
    sourceUrl: row.sourceUrl ?? null,
    lastVerifiedAt: row.lastVerifiedAt?.toISOString() ?? null,
    isStale: isRecordStale(row.lastVerifiedAt),
    imageUrl: publicMediaPath(row.photoFileId),
  }
}

export async function listFacilityServices(db: Database, facilityId: string) {
  return db
    .select({
      id: facilityServices.id,
      serviceKey: facilityServices.serviceKey,
      label: facilityServices.label,
    })
    .from(facilityServices)
    .where(eq(facilityServices.facilityId, facilityId))
    .orderBy(asc(facilityServices.label))
}
