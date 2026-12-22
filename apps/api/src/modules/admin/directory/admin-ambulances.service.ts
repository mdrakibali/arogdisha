import type {
  AdminAmbulanceItem,
  AdminAmbulanceListQuery,
  AdminAmbulanceUpdate,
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
  ambulanceServices,
  auditEvents,
  locations,
  upazilas,
} from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"
import { containsPattern } from "../../../utils/like"
import {
  buildPaginationMeta,
  getPaginationParams,
} from "../../../utils/paginate"
import { assertSourceExists, findUpazilaId } from "./admin-directory-guards"
import { resolveFacilityLocation } from "./facility-location.service"

type Reader = Pick<Database, "select">

const ambulanceFields = {
  id: ambulanceServices.id,
  slug: ambulanceServices.slug,
  name: ambulanceServices.name,
  upazilaId: ambulanceServices.upazilaId,
  upazilaSlug: upazilas.slug,
  upazilaName: upazilas.name,
  address: locations.address,
  phonePrimary: ambulanceServices.phonePrimary,
  phoneSecondary: ambulanceServices.phoneSecondary,
  vehicleType: ambulanceServices.vehicleType,
  coverageArea: ambulanceServices.coverageArea,
  publishedFareBdt: ambulanceServices.publishedFareBdt,
  publicationStatus: ambulanceServices.publicationStatus,
  verificationStatus: ambulanceServices.verificationStatus,
  sourceId: ambulanceServices.sourceId,
  lastVerifiedAt: ambulanceServices.lastVerifiedAt,
  createdAt: ambulanceServices.createdAt,
  updatedAt: ambulanceServices.updatedAt,
}

function selectAmbulances(db: Reader) {
  return db
    .select(ambulanceFields)
    .from(ambulanceServices)
    .innerJoin(upazilas, eq(ambulanceServices.upazilaId, upazilas.id))
    .leftJoin(locations, eq(ambulanceServices.locationId, locations.id))
}

type AmbulanceRow = Pick<
  typeof ambulanceServices.$inferSelect,
  Exclude<
    keyof typeof ambulanceFields,
    "upazilaSlug" | "upazilaName" | "address"
  >
> & { upazilaSlug: string; upazilaName: string; address: string | null }

function toAmbulanceItem(row: AmbulanceRow): AdminAmbulanceItem {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    upazilaId: row.upazilaId,
    upazilaSlug: row.upazilaSlug,
    upazilaName: row.upazilaName,
    address: row.address,
    phonePrimary: row.phonePrimary,
    phoneSecondary: row.phoneSecondary,
    vehicleType: row.vehicleType,
    coverageArea: row.coverageArea,
    publishedFareBdt: row.publishedFareBdt,
    publicationStatus: row.publicationStatus,
    verificationStatus: row.verificationStatus,
    sourceId: row.sourceId,
    lastVerifiedAt: row.lastVerifiedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

function activeAmbulance(id: string) {
  return and(eq(ambulanceServices.id, id), isNull(ambulanceServices.deletedAt))
}

export async function listAdminAmbulances(
  db: Database,
  query: Partial<AdminAmbulanceListQuery>,
) {
  const { page, limit, offset } = getPaginationParams(query)
  const conditions: SQL[] = [isNull(ambulanceServices.deletedAt)]
  if (query.publicationStatus) {
    conditions.push(
      eq(ambulanceServices.publicationStatus, query.publicationStatus),
    )
  }
  if (query.verificationStatus) {
    conditions.push(
      eq(ambulanceServices.verificationStatus, query.verificationStatus),
    )
  }
  if (query.upazila) conditions.push(eq(upazilas.slug, query.upazila))
  const vehiclePattern = containsPattern(query.vehicleType)
  if (vehiclePattern) {
    conditions.push(ilike(ambulanceServices.vehicleType, vehiclePattern))
  }
  const pattern = containsPattern(query.q)
  if (pattern) {
    const search = or(
      ilike(ambulanceServices.name, pattern),
      ilike(ambulanceServices.phonePrimary, pattern),
      ilike(ambulanceServices.coverageArea, pattern),
    )
    if (search) conditions.push(search)
  }
  const whereClause = and(...conditions)

  const [countRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(ambulanceServices)
    .innerJoin(upazilas, eq(ambulanceServices.upazilaId, upazilas.id))
    .where(whereClause)

  const rows = await selectAmbulances(db)
    .where(whereClause)
    .orderBy(desc(ambulanceServices.updatedAt), asc(ambulanceServices.id))
    .limit(limit)
    .offset(offset)

  return {
    items: rows.map(toAmbulanceItem),
    meta: buildPaginationMeta(countRow?.count ?? 0, page, limit),
  }
}

async function readAmbulance(db: Reader, id: string) {
  const [row] = await selectAmbulances(db).where(activeAmbulance(id)).limit(1)
  if (!row) throw ApiError.notFound("অ্যাম্বুলেন্স সেবা খুঁজে পাওয়া যায়নি।")
  return toAmbulanceItem(row)
}

export function getAdminAmbulance(db: Database, id: string) {
  return readAmbulance(db, id)
}

export async function updateAdminAmbulance(
  db: Database,
  id: string,
  actorUserId: string,
  input: AdminAmbulanceUpdate,
) {
  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select({
        upazilaId: ambulanceServices.upazilaId,
        locationId: ambulanceServices.locationId,
        verificationStatus: ambulanceServices.verificationStatus,
      })
      .from(ambulanceServices)
      .where(activeAmbulance(id))
      .limit(1)
      .for("update")
    if (!existing) {
      throw ApiError.notFound("অ্যাম্বুলেন্স সেবা খুঁজে পাওয়া যায়নি।")
    }

    await assertSourceExists(tx, input.sourceId)
    const upazilaId =
      input.upazilaSlug !== undefined
        ? await findUpazilaId(tx, input.upazilaSlug)
        : existing.upazilaId
    const locationId = await resolveFacilityLocation(tx, existing, upazilaId, {
      address: input.address,
    })

    await tx
      .update(ambulanceServices)
      .set({
        name: input.name,
        phonePrimary: input.phonePrimary,
        phoneSecondary: input.phoneSecondary,
        vehicleType: input.vehicleType,
        coverageArea: input.coverageArea,
        publishedFareBdt: input.publishedFareBdt,
        publicationStatus: input.publicationStatus,
        sourceId: input.sourceId,
        upazilaId,
        locationId,
        // BR-003/BR-004: a verified record that is edited is no longer verified.
        ...(existing.verificationStatus === "VERIFIED"
          ? {
              verificationStatus: "NEEDS_REVERIFICATION" as const,
              lastVerifiedAt: null,
            }
          : {}),
        version: sql`${ambulanceServices.version} + 1`,
        updatedAt: new Date(),
      })
      .where(eq(ambulanceServices.id, id))

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "AMBULANCE_UPDATED",
      entityType: "ambulance",
      entityId: id,
    })

    return readAmbulance(tx, id)
  })
}

export async function archiveAdminAmbulance(
  db: Database,
  id: string,
  actorUserId: string,
  reason?: string,
) {
  return db.transaction(async (tx) => {
    const [archived] = await tx
      .update(ambulanceServices)
      .set({
        publicationStatus: "ARCHIVED",
        deletedAt: new Date(),
        deletedBy: actorUserId,
        updatedAt: new Date(),
      })
      .where(activeAmbulance(id))
      .returning({ id: ambulanceServices.id })
    if (!archived) {
      throw ApiError.notFound("অ্যাম্বুলেন্স সেবা খুঁজে পাওয়া যায়নি।")
    }

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "AMBULANCE_ARCHIVED",
      entityType: "ambulance",
      entityId: id,
      ...(reason ? { metadata: { reason } } : {}),
    })

    return { id, archived: true }
  })
}
