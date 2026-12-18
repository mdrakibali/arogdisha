import type {
  AdminFacilityInput,
  AdminFacilityUpdate,
} from "@arogdisha/contracts"
import { generateSlug } from "@arogdisha/utils"
import { and, desc, eq, isNull, sql, type SQL } from "drizzle-orm"

import type { Database } from "../../../db"
import {
  auditEvents,
  healthcareFacilities,
  locations,
  upazilas,
} from "../../../db/schema"
import { resolveFacilityLocation } from "./facility-location.service"
import { ApiError } from "../../../utils/apiError"
import {
  buildPaginationMeta,
  getPaginationParams,
} from "../../../utils/paginate"

export async function listAdminFacilities(
  db: Database,
  query: {
    facilityType?: "hospital" | "clinic_diagnostic" | "blood_bank" | "pharmacy"
    page?: number
    limit?: number
  },
) {
  const { page, limit, offset } = getPaginationParams(query)
  const conditions: SQL[] = [isNull(healthcareFacilities.deletedAt)]
  if (query.facilityType) {
    conditions.push(eq(healthcareFacilities.facilityType, query.facilityType))
  }
  const whereClause = and(...conditions)

  const [countRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(healthcareFacilities)
    .where(whereClause)

  const rows = await db
    .select()
    .from(healthcareFacilities)
    .where(whereClause)
    .orderBy(desc(healthcareFacilities.updatedAt))
    .limit(limit)
    .offset(offset)

  return {
    items: rows.map((r) => ({
      ...r,
      lastVerifiedAt: r.lastVerifiedAt?.toISOString() ?? null,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    })),
    meta: buildPaginationMeta(countRow?.count ?? 0, page, limit),
  }
}

export async function createAdminFacility(
  db: Database,
  actorUserId: string,
  input: AdminFacilityInput,
) {
  return db.transaction(async (tx) => {
    const [upz] = await tx
      .select({ id: upazilas.id })
      .from(upazilas)
      .where(eq(upazilas.slug, input.upazilaSlug))
      .limit(1)
    if (!upz) throw ApiError.badRequest("অবৈধ উপজেলা।")

    if (input.googleMapsUrl && !input.address) {
      throw ApiError.badRequest("মানচিত্রের লিংকের সাথে ঠিকানা প্রদান করুন।")
    }
    let locationId: string | null = null
    if (input.address) {
      const [loc] = await tx
        .insert(locations)
        .values({
          upazilaId: upz.id,
          address: input.address,
          googleMapsUrl: input.googleMapsUrl ?? null,
        })
        .returning({ id: locations.id })
      locationId = loc?.id ?? null
    }

    const [created] = await tx
      .insert(healthcareFacilities)
      .values({
        slug: generateSlug(input.name, input.facilityType),
        facilityType: input.facilityType,
        name: input.name,
        upazilaId: upz.id,
        locationId,
        phonePrimary: input.phonePrimary ?? null,
        phoneSecondary: input.phoneSecondary ?? null,
        email: input.email ?? null,
        overview: input.overview ?? null,
        openingHours: input.openingHours ?? null,
        dghsCode: input.dghsCode ?? null,
        licenseNo: input.licenseNo ?? null,
        publicationStatus: input.publicationStatus,
        sourceId: input.sourceId ?? null,
      })
      .returning()

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "FACILITY_CREATED",
      entityType: "healthcare_facility",
      entityId: created?.id ?? null,
    })

    return created
  })
}

function pickFacilityUpdates(input: AdminFacilityUpdate) {
  const {
    name,
    phonePrimary,
    phoneSecondary,
    email,
    overview,
    openingHours,
    dghsCode,
    licenseNo,
    publicationStatus,
    sourceId,
  } = input
  return {
    name,
    phonePrimary,
    phoneSecondary,
    email,
    overview,
    openingHours,
    dghsCode,
    licenseNo,
    publicationStatus,
    sourceId,
  }
}

export async function updateAdminFacility(
  db: Database,
  facilityId: string,
  actorUserId: string,
  input: AdminFacilityUpdate,
) {
  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(healthcareFacilities)
      .where(
        and(
          eq(healthcareFacilities.id, facilityId),
          isNull(healthcareFacilities.deletedAt),
        ),
      )
      .limit(1)
      .for("update")
    if (!existing) throw ApiError.notFound("প্রতিষ্ঠান খুঁজে পাওয়া যায়নি।")

    let upazilaId = existing.upazilaId
    if (input.upazilaSlug !== undefined) {
      const [upazila] = await tx
        .select({ id: upazilas.id })
        .from(upazilas)
        .where(eq(upazilas.slug, input.upazilaSlug))
        .limit(1)
      if (!upazila) throw ApiError.badRequest("অবৈধ উপজেলা।")
      upazilaId = upazila.id
    }

    const locationId = await resolveFacilityLocation(
      tx,
      existing,
      upazilaId,
      input,
    )
    const [updated] = await tx
      .update(healthcareFacilities)
      .set({
        ...pickFacilityUpdates(input),
        upazilaId,
        locationId,
        version: sql`${healthcareFacilities.version} + 1`,
        updatedAt: new Date(),
      })
      .where(eq(healthcareFacilities.id, facilityId))
      .returning()

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "FACILITY_UPDATED",
      entityType: "healthcare_facility",
      entityId: facilityId,
    })

    return updated
  })
}

export async function archiveAdminFacility(
  db: Database,
  facilityId: string,
  actorUserId: string,
) {
  return db.transaction(async (tx) => {
    const [archived] = await tx
      .update(healthcareFacilities)
      .set({
        publicationStatus: "ARCHIVED",
        deletedAt: new Date(),
        deletedBy: actorUserId,
        version: sql`${healthcareFacilities.version} + 1`,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(healthcareFacilities.id, facilityId),
          isNull(healthcareFacilities.deletedAt),
        ),
      )
      .returning({ id: healthcareFacilities.id })

    if (!archived) throw ApiError.notFound("প্রতিষ্ঠান খুঁজে পাওয়া যায়নি।")

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "FACILITY_ARCHIVED",
      entityType: "healthcare_facility",
      entityId: facilityId,
    })

    return { id: facilityId, archived: true }
  })
}
