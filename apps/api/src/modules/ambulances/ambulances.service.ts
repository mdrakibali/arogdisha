import type { AmbulanceFareItem, AmbulanceSummary } from "@arogdisha/contracts"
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
  not,
} from "drizzle-orm"

import type { Database } from "../../db"
import {
  ambulanceServices,
  informationSources,
  locations,
  upazilas,
} from "../../db/schema"
import { ApiError } from "../../utils/apiError"
import { buildPaginationMeta, getPaginationParams } from "../../utils/paginate"
import {
  normalizeSearchQuery,
  resolveSortColumn,
  resolveSortOrder,
} from "../../utils/query"
import { escapeLikePattern } from "../../utils/like"
import { isRecordStale } from "../facilities/facilities.service"
import type { AmbulanceListQuery } from "./ambulances.validation"

const AMBULANCE_SORT_COLUMNS = {
  name: ambulanceServices.name,
  fare: ambulanceServices.publishedFareBdt,
  verified: ambulanceServices.lastVerifiedAt,
} as const

export async function listPublishedAmbulances(
  db: Database,
  query: AmbulanceListQuery,
) {
  const { page, limit, offset } = getPaginationParams(query)
  const search = normalizeSearchQuery(query.q)
  const vehicleFilter = normalizeSearchQuery(query.vehicleType)
  const areaFilter = normalizeSearchQuery(query.coverageArea)

  const conditions: SQL[] = [
    eq(ambulanceServices.publicationStatus, "PUBLISHED"),
    not(ambulanceServices.isSample),
    isNull(ambulanceServices.deletedAt),
  ]

  if (query.upazila) {
    conditions.push(eq(upazilas.slug, query.upazila))
  }

  if (vehicleFilter) {
    conditions.push(
      ilike(
        ambulanceServices.vehicleType,
        `%${escapeLikePattern(vehicleFilter)}%`,
      ),
    )
  }

  if (areaFilter) {
    conditions.push(
      ilike(
        ambulanceServices.coverageArea,
        `%${escapeLikePattern(areaFilter)}%`,
      ),
    )
  }

  if (search) {
    const pattern = `%${escapeLikePattern(search)}%`
    conditions.push(
      or(
        ilike(ambulanceServices.name, pattern),
        ilike(sql`coalesce(${ambulanceServices.coverageArea}, '')`, pattern),
        ilike(sql`coalesce(${ambulanceServices.vehicleType}, '')`, pattern),
      )!,
    )
  }

  const whereClause = and(...conditions)

  const [countRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(ambulanceServices)
    .innerJoin(upazilas, eq(ambulanceServices.upazilaId, upazilas.id))
    .where(whereClause)

  const total = countRow?.count ?? 0

  const sortCol = resolveSortColumn(query.sort, AMBULANCE_SORT_COLUMNS, "name")
  const sortOrder = resolveSortOrder(query.order)
  const primaryOrder =
    query.sort === "fare"
      ? sortOrder === "desc"
        ? sql`${ambulanceServices.publishedFareBdt} DESC NULLS LAST`
        : sql`${ambulanceServices.publishedFareBdt} ASC NULLS LAST`
      : sortOrder === "desc"
        ? desc(sortCol)
        : asc(sortCol)

  const rows = await db
    .select({
      id: ambulanceServices.id,
      slug: ambulanceServices.slug,
      name: ambulanceServices.name,
      upazilaSlug: upazilas.slug,
      upazilaName: upazilas.name,
      address: locations.address,
      phonePrimary: ambulanceServices.phonePrimary,
      phoneSecondary: ambulanceServices.phoneSecondary,
      vehicleType: ambulanceServices.vehicleType,
      coverageArea: ambulanceServices.coverageArea,
      publishedFareBdt: ambulanceServices.publishedFareBdt,
      verificationStatus: ambulanceServices.verificationStatus,
      sourceName: informationSources.name,
      lastVerifiedAt: ambulanceServices.lastVerifiedAt,
    })
    .from(ambulanceServices)
    .innerJoin(upazilas, eq(ambulanceServices.upazilaId, upazilas.id))
    .leftJoin(locations, eq(ambulanceServices.locationId, locations.id))
    .leftJoin(
      informationSources,
      eq(ambulanceServices.sourceId, informationSources.id),
    )
    .where(whereClause)
    .orderBy(primaryOrder, asc(ambulanceServices.id))
    .limit(limit)
    .offset(offset)

  const items: AmbulanceSummary[] = rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    upazilaSlug: row.upazilaSlug,
    upazilaName: row.upazilaName,
    address: row.address ?? null,
    phonePrimary: row.phonePrimary ?? null,
    phoneSecondary: row.phoneSecondary ?? null,
    vehicleType: row.vehicleType ?? null,
    coverageArea: row.coverageArea ?? null,
    publishedFareBdt: row.publishedFareBdt ?? null,
    verificationStatus: row.verificationStatus,
    sourceName: row.sourceName ?? null,
    lastVerifiedAt: row.lastVerifiedAt?.toISOString() ?? null,
    isStale: isRecordStale(row.lastVerifiedAt),
  }))

  return {
    items,
    meta: buildPaginationMeta(total, page, limit),
  }
}

export async function getPublishedAmbulanceBySlug(
  db: Database,
  slug: string,
): Promise<AmbulanceSummary> {
  const [row] = await db
    .select({
      id: ambulanceServices.id,
      slug: ambulanceServices.slug,
      name: ambulanceServices.name,
      upazilaSlug: upazilas.slug,
      upazilaName: upazilas.name,
      address: locations.address,
      phonePrimary: ambulanceServices.phonePrimary,
      phoneSecondary: ambulanceServices.phoneSecondary,
      vehicleType: ambulanceServices.vehicleType,
      coverageArea: ambulanceServices.coverageArea,
      publishedFareBdt: ambulanceServices.publishedFareBdt,
      verificationStatus: ambulanceServices.verificationStatus,
      sourceName: informationSources.name,
      lastVerifiedAt: ambulanceServices.lastVerifiedAt,
    })
    .from(ambulanceServices)
    .innerJoin(upazilas, eq(ambulanceServices.upazilaId, upazilas.id))
    .leftJoin(locations, eq(ambulanceServices.locationId, locations.id))
    .leftJoin(
      informationSources,
      eq(ambulanceServices.sourceId, informationSources.id),
    )
    .where(
      and(
        eq(ambulanceServices.slug, slug),
        eq(ambulanceServices.publicationStatus, "PUBLISHED"),
        not(ambulanceServices.isSample),
        isNull(ambulanceServices.deletedAt),
      ),
    )
    .limit(1)

  if (!row) {
    throw ApiError.notFound("অ্যাম্বুলেন্স সেবার তথ্য খুঁজে পাওয়া যায়নি।")
  }

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    upazilaSlug: row.upazilaSlug,
    upazilaName: row.upazilaName,
    address: row.address ?? null,
    phonePrimary: row.phonePrimary ?? null,
    phoneSecondary: row.phoneSecondary ?? null,
    vehicleType: row.vehicleType ?? null,
    coverageArea: row.coverageArea ?? null,
    publishedFareBdt: row.publishedFareBdt ?? null,
    verificationStatus: row.verificationStatus,
    sourceName: row.sourceName ?? null,
    lastVerifiedAt: row.lastVerifiedAt?.toISOString() ?? null,
    isStale: isRecordStale(row.lastVerifiedAt),
  }
}

export async function getAmbulanceFaresById(
  db: Database,
  ambulanceId: string,
): Promise<AmbulanceFareItem[]> {
  const [row] = await db
    .select({
      id: ambulanceServices.id,
      name: ambulanceServices.name,
      vehicleType: ambulanceServices.vehicleType,
      coverageArea: ambulanceServices.coverageArea,
      publishedFareBdt: ambulanceServices.publishedFareBdt,
      sourceName: informationSources.name,
      lastVerifiedAt: ambulanceServices.lastVerifiedAt,
    })
    .from(ambulanceServices)
    .leftJoin(
      informationSources,
      eq(ambulanceServices.sourceId, informationSources.id),
    )
    .where(
      and(
        eq(ambulanceServices.id, ambulanceId),
        eq(ambulanceServices.publicationStatus, "PUBLISHED"),
        not(ambulanceServices.isSample),
        isNull(ambulanceServices.deletedAt),
      ),
    )
    .limit(1)

  if (!row) {
    throw ApiError.notFound("অ্যাম্বুলেন্স সেবার তথ্য খুঁজে পাওয়া যায়নি।")
  }

  return [
    {
      ambulanceId: row.id,
      ambulanceName: row.name,
      vehicleType: row.vehicleType ?? null,
      coverageArea: row.coverageArea ?? null,
      publishedFareBdt: row.publishedFareBdt ?? null,
      fareNote: row.publishedFareBdt
        ? "প্রকাশিত আনুমানিক/নির্ধারিত ভাড়া; দূরত্ব ও সময়ভেদে পরিবর্তন হতে পারে।"
        : "নির্ধারিত ভাড়া প্রকাশ করা হয়নি; ফোনে সরাসরি নিশ্চিত করুন।",
      sourceName: row.sourceName ?? null,
      lastVerifiedAt: row.lastVerifiedAt?.toISOString() ?? null,
      isStale: isRecordStale(row.lastVerifiedAt),
    },
  ]
}
