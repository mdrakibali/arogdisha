import type {
  AdminFacilityDetail,
  AdminFacilityListItem,
  AdminFacilityListQuery,
} from "@arogdisha/contracts"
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

import type { Database } from "../../../db"
import {
  facilityServices,
  healthcareFacilities,
  locations,
  upazilas,
} from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"
import { containsPattern } from "../../../utils/like"
import {
  buildPaginationMeta,
  getPaginationParams,
} from "../../../utils/paginate"

const facilityFields = {
  id: healthcareFacilities.id,
  slug: healthcareFacilities.slug,
  facilityType: healthcareFacilities.facilityType,
  name: healthcareFacilities.name,
  upazilaId: healthcareFacilities.upazilaId,
  upazilaSlug: upazilas.slug,
  upazilaName: upazilas.name,
  phonePrimary: healthcareFacilities.phonePrimary,
  phoneSecondary: healthcareFacilities.phoneSecondary,
  email: healthcareFacilities.email,
  overview: healthcareFacilities.overview,
  openingHours: healthcareFacilities.openingHours,
  photoFileId: healthcareFacilities.photoFileId,
  imageAlt: healthcareFacilities.imageAlt,
  dghsCode: healthcareFacilities.dghsCode,
  licenseNo: healthcareFacilities.licenseNo,
  isPrimary: healthcareFacilities.isPrimary,
  publicationStatus: healthcareFacilities.publicationStatus,
  verificationStatus: healthcareFacilities.verificationStatus,
  sourceId: healthcareFacilities.sourceId,
  lastVerifiedAt: healthcareFacilities.lastVerifiedAt,
  version: healthcareFacilities.version,
  createdAt: healthcareFacilities.createdAt,
  updatedAt: healthcareFacilities.updatedAt,
}

type FacilityRow = Pick<
  typeof healthcareFacilities.$inferSelect,
  Exclude<keyof typeof facilityFields, "upazilaSlug" | "upazilaName">
> & { upazilaSlug: string; upazilaName: string }

function toFacilityListItem(row: FacilityRow): AdminFacilityListItem {
  return {
    id: row.id,
    slug: row.slug,
    facilityType: row.facilityType,
    name: row.name,
    upazilaId: row.upazilaId,
    upazilaSlug: row.upazilaSlug,
    upazilaName: row.upazilaName,
    phonePrimary: row.phonePrimary,
    phoneSecondary: row.phoneSecondary,
    email: row.email,
    overview: row.overview,
    openingHours: row.openingHours,
    photoFileId: row.photoFileId,
    imageAlt: row.imageAlt,
    dghsCode: row.dghsCode,
    licenseNo: row.licenseNo,
    isPrimary: row.isPrimary,
    publicationStatus: row.publicationStatus,
    verificationStatus: row.verificationStatus,
    sourceId: row.sourceId,
    lastVerifiedAt: row.lastVerifiedAt?.toISOString() ?? null,
    version: row.version,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

export async function listAdminFacilities(
  db: Database,
  query: Partial<AdminFacilityListQuery>,
) {
  const { page, limit, offset } = getPaginationParams(query)
  const conditions: SQL[] = [isNull(healthcareFacilities.deletedAt)]
  if (query.facilityType) {
    conditions.push(eq(healthcareFacilities.facilityType, query.facilityType))
  }
  if (query.publicationStatus) {
    conditions.push(
      eq(healthcareFacilities.publicationStatus, query.publicationStatus),
    )
  }
  if (query.verificationStatus) {
    conditions.push(
      eq(healthcareFacilities.verificationStatus, query.verificationStatus),
    )
  }
  if (query.upazila) conditions.push(eq(upazilas.slug, query.upazila))
  const pattern = containsPattern(query.q)
  if (pattern) {
    const search = or(
      ilike(healthcareFacilities.name, pattern),
      ilike(healthcareFacilities.dghsCode, pattern),
      ilike(healthcareFacilities.licenseNo, pattern),
    )
    if (search) conditions.push(search)
  }
  const whereClause = and(...conditions)

  const [countRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(healthcareFacilities)
    .innerJoin(upazilas, eq(healthcareFacilities.upazilaId, upazilas.id))
    .where(whereClause)

  const rows = await db
    .select(facilityFields)
    .from(healthcareFacilities)
    .innerJoin(upazilas, eq(healthcareFacilities.upazilaId, upazilas.id))
    .where(whereClause)
    .orderBy(desc(healthcareFacilities.updatedAt), asc(healthcareFacilities.id))
    .limit(limit)
    .offset(offset)

  return {
    items: rows.map(toFacilityListItem),
    meta: buildPaginationMeta(countRow?.count ?? 0, page, limit),
  }
}

/** Admin detail read: includes DRAFT/ARCHIVED-status facilities that are not soft-deleted. */
export async function getAdminFacility(
  db: Pick<Database, "select">,
  facilityId: string,
): Promise<AdminFacilityDetail> {
  const [row] = await db
    .select({
      ...facilityFields,
      locationId: locations.id,
      locationAddress: locations.address,
      locationLatitude: locations.latitude,
      locationLongitude: locations.longitude,
      locationMapsUrl: locations.googleMapsUrl,
    })
    .from(healthcareFacilities)
    .innerJoin(upazilas, eq(healthcareFacilities.upazilaId, upazilas.id))
    .leftJoin(locations, eq(healthcareFacilities.locationId, locations.id))
    .where(
      and(
        eq(healthcareFacilities.id, facilityId),
        isNull(healthcareFacilities.deletedAt),
      ),
    )
    .limit(1)
  if (!row) throw ApiError.notFound("প্রতিষ্ঠান খুঁজে পাওয়া যায়নি।")

  const services = await db
    .select({
      id: facilityServices.id,
      serviceKey: facilityServices.serviceKey,
      label: facilityServices.label,
    })
    .from(facilityServices)
    .where(eq(facilityServices.facilityId, facilityId))
    .orderBy(asc(facilityServices.label))

  return {
    ...toFacilityListItem(row),
    location:
      row.locationId && row.locationAddress
        ? {
            address: row.locationAddress,
            latitude: row.locationLatitude,
            longitude: row.locationLongitude,
            googleMapsUrl: row.locationMapsUrl,
          }
        : null,
    services: services.map((service) => ({
      id: service.id,
      serviceKey: service.serviceKey,
      label: service.label,
    })),
  }
}
