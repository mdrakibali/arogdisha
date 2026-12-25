import type {
  AdminFacilityInput,
  AdminFacilityUpdate,
} from "@arogdisha/contracts"
import { generateSlug } from "@arogdisha/utils"
import { and, eq, isNull, sql } from "drizzle-orm"

import type { Database } from "../../../db"
import {
  auditEvents,
  healthcareFacilities,
  locations,
  upazilas,
} from "../../../db/schema"
import {
  assertDirectoryImage,
  assertSourceExists,
} from "./admin-directory-guards"
import {
  coordinatesOfMapsUrl,
  resolveFacilityLocation,
} from "./facility-location.service"
import { ApiError } from "../../../utils/apiError"
import { toAdminRecord } from "./admin-response"

export async function createAdminFacility(
  db: Pick<Database, "transaction">,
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
    await assertSourceExists(tx, input.sourceId)
    await assertDirectoryImage(tx, input.photoFileId, "FACILITY_PHOTO")
    let locationId: string | null = null
    if (input.address) {
      const [loc] = await tx
        .insert(locations)
        .values({
          upazilaId: upz.id,
          address: input.address,
          googleMapsUrl: input.googleMapsUrl ?? null,
          ...coordinatesOfMapsUrl(input.googleMapsUrl),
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
        photoFileId: input.photoFileId ?? null,
        imageAlt: input.imageAlt ?? null,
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

    return toAdminRecord(created)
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
    photoFileId,
    imageAlt,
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
    photoFileId,
    imageAlt,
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

    if (
      input.expectedVersion !== undefined &&
      input.expectedVersion !== existing.version
    ) {
      throw ApiError.conflict("প্রতিষ্ঠানের রেকর্ডটি পরিবর্তিত হয়েছে।")
    }
    await assertSourceExists(tx, input.sourceId)
    if (input.photoFileId !== existing.photoFileId)
      await assertDirectoryImage(tx, input.photoFileId, "FACILITY_PHOTO")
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
    const changes = pickFacilityUpdates(input)
    const materialChange =
      upazilaId !== existing.upazilaId ||
      locationId !== existing.locationId ||
      Object.entries(changes).some(
        ([field, value]) =>
          field !== "publicationStatus" &&
          value !== undefined &&
          value !== existing[field as keyof typeof changes],
      )
    const [updated] = await tx
      .update(healthcareFacilities)
      .set({
        ...changes,
        ...(materialChange && existing.verificationStatus === "VERIFIED"
          ? {
              verificationStatus: "NEEDS_REVERIFICATION" as const,
              lastVerifiedAt: null,
            }
          : {}),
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

    return toAdminRecord(updated)
  })
}

export async function archiveAdminFacility(
  db: Database,
  facilityId: string,
  actorUserId: string,
  reason?: string,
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
      ...(reason ? { metadata: { reason } } : {}),
    })

    return { id: facilityId, archived: true }
  })
}
