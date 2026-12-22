import type {
  AdminChamberDeactivateResult,
  AdminChamberItem,
  AdminChamberUpdate,
} from "@arogdisha/contracts"
import { and, eq, exists, isNull, sql } from "drizzle-orm"

import type { Database } from "../../../db"
import {
  auditEvents,
  doctorChamberSlots,
  doctorChambers,
  doctors,
  healthcareFacilities,
} from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"
import {
  assertNoOverlappingSlots,
  demoteOtherPrimaryChambers,
} from "./admin-chamber-rules"
import { getAdminChamber } from "./admin-chambers-read.service"
import { assertSourceExists, findUpazilaId } from "./admin-directory-guards"
import { resolveFacilityLocation } from "./facility-location.service"

const notFoundMessage = "চেম্বার খুঁজে পাওয়া যায়নি।"

export async function updateAdminChamber(
  db: Database,
  chamberId: string,
  actorUserId: string,
  input: AdminChamberUpdate,
): Promise<AdminChamberItem> {
  if (input.slots) assertNoOverlappingSlots(input.slots)

  return db.transaction(async (tx) => {
    // Lock order: doctor first (same as chamber creation), then the chamber.
    const [owner] = await tx
      .select({ doctorId: doctorChambers.doctorId })
      .from(doctorChambers)
      .innerJoin(doctors, eq(doctorChambers.doctorId, doctors.id))
      .where(and(eq(doctorChambers.id, chamberId), isNull(doctors.deletedAt)))
      .limit(1)
    if (!owner) throw ApiError.notFound(notFoundMessage)

    const [doctor] = await tx
      .select({ id: doctors.id })
      .from(doctors)
      .where(and(eq(doctors.id, owner.doctorId), isNull(doctors.deletedAt)))
      .limit(1)
      .for("update")
    if (!doctor) throw ApiError.notFound(notFoundMessage)

    const [existing] = await tx
      .select({
        upazilaId: doctorChambers.upazilaId,
        locationId: doctorChambers.locationId,
        facilityId: doctorChambers.facilityId,
        version: doctorChambers.version,
      })
      .from(doctorChambers)
      .where(eq(doctorChambers.id, chamberId))
      .limit(1)
      .for("update")
    if (!existing) throw ApiError.notFound(notFoundMessage)

    if (
      input.expectedVersion !== undefined &&
      input.expectedVersion !== existing.version
    ) {
      throw ApiError.conflict("চেম্বারের রেকর্ডটি পরিবর্তিত হয়েছে।")
    }
    await assertSourceExists(tx, input.sourceId)
    const upazilaId =
      input.upazilaSlug !== undefined
        ? await findUpazilaId(tx, input.upazilaSlug)
        : existing.upazilaId
    const facilityId =
      input.facilityId !== undefined ? input.facilityId : existing.facilityId
    if (
      facilityId &&
      (input.facilityId !== undefined || upazilaId !== existing.upazilaId)
    ) {
      const [facility] = await tx
        .select({ id: healthcareFacilities.id })
        .from(healthcareFacilities)
        .where(
          and(
            eq(healthcareFacilities.id, facilityId),
            eq(healthcareFacilities.upazilaId, upazilaId),
            isNull(healthcareFacilities.deletedAt),
          ),
        )
        .limit(1)
        .for("share")
      if (!facility) {
        throw ApiError.badRequest(
          "প্রতিষ্ঠানটি নির্বাচিত উপজেলায় নেই বা সক্রিয় নয়।",
        )
      }
    }

    const locationId = await resolveFacilityLocation(tx, existing, upazilaId, {
      address: input.address,
    })
    const materialChange =
      input.chamberName !== undefined ||
      input.sourceId !== undefined ||
      input.isActive !== undefined ||
      input.serialPhone !== undefined ||
      input.visitFeeBdt !== undefined ||
      input.facilityId !== undefined ||
      input.upazilaSlug !== undefined ||
      input.address !== undefined ||
      input.slots !== undefined

    await tx
      .update(doctorChambers)
      .set({
        chamberName: input.chamberName,
        facilityId,
        upazilaId,
        locationId,
        serialPhone: input.serialPhone,
        visitFeeBdt: input.visitFeeBdt,
        isPrimary: input.isPrimary,
        isActive: input.isActive,
        sourceId: input.sourceId,
        // BR-003/BR-004: a changed fee, phone, place or schedule invalidates
        // the previous verification timestamp until it is verified again.
        ...(materialChange
          ? {
              lastVerifiedAt: null,
              verificationStatus: "NEEDS_REVERIFICATION" as const,
            }
          : {}),
        version: sql`${doctorChambers.version} + 1`,
        updatedAt: new Date(),
      })
      .where(eq(doctorChambers.id, chamberId))

    if (input.isPrimary === true) {
      await demoteOtherPrimaryChambers(tx, owner.doctorId, chamberId)
    }

    if (input.slots !== undefined) {
      await tx
        .delete(doctorChamberSlots)
        .where(eq(doctorChamberSlots.chamberId, chamberId))
      if (input.slots.length > 0) {
        await tx.insert(doctorChamberSlots).values(
          input.slots.map((slot) => ({
            chamberId,
            weekday: slot.weekday,
            startTimeDhaka: slot.startTimeDhaka,
            endTimeDhaka: slot.endTimeDhaka,
            isActive: slot.isActive,
          })),
        )
      }
    }

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "CHAMBER_UPDATED",
      entityType: "doctor_chamber",
      entityId: chamberId,
    })

    return getAdminChamber(tx, chamberId)
  })
}

/** Chambers have no `deleted_at`; removal deactivates and clears primary. */
export async function deactivateAdminChamber(
  db: Database,
  chamberId: string,
  actorUserId: string,
): Promise<AdminChamberDeactivateResult> {
  return db.transaction(async (tx) => {
    const [updated] = await tx
      .update(doctorChambers)
      .set({
        isActive: false,
        isPrimary: false,
        version: sql`${doctorChambers.version} + 1`,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(doctorChambers.id, chamberId),
          exists(
            tx
              .select({ id: doctors.id })
              .from(doctors)
              .where(
                and(
                  eq(doctors.id, doctorChambers.doctorId),
                  isNull(doctors.deletedAt),
                ),
              ),
          ),
        ),
      )
      .returning({ id: doctorChambers.id })
    if (!updated) throw ApiError.notFound(notFoundMessage)

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "CHAMBER_DEACTIVATED",
      entityType: "doctor_chamber",
      entityId: chamberId,
    })

    return { id: chamberId, deactivated: true }
  })
}
