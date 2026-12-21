import type { AdminChamberInput } from "@arogdisha/contracts"
import { and, eq, isNull } from "drizzle-orm"

import type { Database } from "../../../db"
import {
  auditEvents,
  doctorChambers,
  doctorChamberSlots,
  doctors,
  healthcareFacilities,
  locations,
  upazilas,
} from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"
import {
  assertNoOverlappingSlots,
  demoteOtherPrimaryChambers,
} from "./admin-chamber-rules"
import { toAdminRecord } from "./admin-response"

export async function createAdminChamber(
  db: Pick<Database, "transaction">,
  actorUserId: string,
  input: AdminChamberInput,
) {
  assertNoOverlappingSlots(input.slots)
  return db.transaction(async (tx) => {
    const [upz] = await tx
      .select({ id: upazilas.id })
      .from(upazilas)
      .where(eq(upazilas.slug, input.upazilaSlug))
      .limit(1)
    if (!upz) throw ApiError.badRequest("অবৈধ উপজেলা।")

    const [doctor] = await tx
      .select({ id: doctors.id })
      .from(doctors)
      .where(and(eq(doctors.id, input.doctorId), isNull(doctors.deletedAt)))
      .limit(1)
      .for("update")
    if (!doctor) throw ApiError.notFound("ডাক্তারের তথ্য খুঁজে পাওয়া যায়নি।")

    if (input.facilityId) {
      const [facility] = await tx
        .select({ id: healthcareFacilities.id })
        .from(healthcareFacilities)
        .where(
          and(
            eq(healthcareFacilities.id, input.facilityId),
            eq(healthcareFacilities.upazilaId, upz.id),
            isNull(healthcareFacilities.deletedAt),
          ),
        )
        .limit(1)
        .for("update")
      if (!facility)
        throw ApiError.badRequest(
          "প্রতিষ্ঠানটি নির্বাচিত উপজেলায় নেই বা সক্রিয় নয়।",
        )
    }

    let locationId: string | null = null
    if (input.address) {
      const [loc] = await tx
        .insert(locations)
        .values({ upazilaId: upz.id, address: input.address })
        .returning({ id: locations.id })
      locationId = loc?.id ?? null
    }

    const [created] = await tx
      .insert(doctorChambers)
      .values({
        doctorId: input.doctorId,
        facilityId: input.facilityId ?? null,
        chamberName: input.chamberName,
        upazilaId: upz.id,
        locationId,
        serialPhone: input.serialPhone ?? null,
        visitFeeBdt: input.visitFeeBdt ?? null,
        isPrimary: input.isPrimary,
        isActive: input.isActive,
        sourceId: input.sourceId ?? null,
      })
      .returning()

    if (!created) throw ApiError.internal("চেম্বার তৈরি করা যায়নি।")

    if (created.isPrimary) {
      await demoteOtherPrimaryChambers(tx, input.doctorId, created.id)
    }

    if (input.slots.length > 0) {
      await tx.insert(doctorChamberSlots).values(
        input.slots.map((slot) => ({
          chamberId: created.id,
          weekday: slot.weekday,
          startTimeDhaka: slot.startTimeDhaka,
          endTimeDhaka: slot.endTimeDhaka,
          isActive: slot.isActive,
        })),
      )
    }

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "CHAMBER_CREATED",
      entityType: "doctor_chamber",
      entityId: created.id,
    })

    return toAdminRecord(created)
  })
}
