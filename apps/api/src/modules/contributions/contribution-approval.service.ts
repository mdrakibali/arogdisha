import { resolveFacilityLocation } from "../admin/directory/facility-location.service"
import { applyChildCorrection } from "./child-correction.service"
import {
  CorrectionPayloadSchemas,
  ContributionTargetEntityTypeSchema,
} from "@arogdisha/contracts"
import { and, eq, isNull, sql } from "drizzle-orm"

import type { Database } from "../../db"
import {
  ambulanceServices,
  doctors,
  emergencyContacts,
  healthcareFacilities,
  testPrices,
  type contributions,
  type stagedRevisions,
} from "../../db/schema"
import { ApiError } from "../../utils/apiError"
import {
  publishNewContribution,
  type AppliedRecord,
} from "./new-contribution.service"
import { updateTestPriceWithHistory } from "../tests/price-history.service"

export async function applyContributionRevision(
  tx: Pick<Database, "select" | "insert" | "update" | "transaction" | "delete">,
  row: typeof contributions.$inferSelect,
  revision: typeof stagedRevisions.$inferSelect,
  actorUserId: string,
  sourceId?: string,
): Promise<AppliedRecord[]> {
  if (!row.targetEntityType && !row.targetEntityId)
    return publishNewContribution(
      tx,
      row.category,
      revision.proposedPayload,
      actorUserId,
      sourceId,
    )
  const target = ContributionTargetEntityTypeSchema.safeParse(
    row.targetEntityType,
  )
  if (!target.success || !row.targetEntityId) throw unsupportedRevision()
  const targetId = row.targetEntityId
  const baseVersion = revision.baseVersion
  const applied: AppliedRecord[] = [
    {
      entityType: isFacilityTarget(target.data) ? "facility" : target.data,
      entityId: targetId,
    },
  ]

  if (
    target.data === "doctor_chamber" ||
    target.data === "blood_bank_service" ||
    target.data === "hospital_fee"
  ) {
    const changed = await applyChildCorrection(
      tx,
      target.data,
      targetId,
      baseVersion,
      revision.proposedPayload,
    )
    if (!changed.length) throw targetConflict()
    return applied
  }
  if (target.data === "doctor") {
    const patch = CorrectionPayloadSchemas.doctor.safeParse(
      revision.proposedPayload,
    )
    if (!patch.success || Object.keys(patch.data).length === 0)
      throw unsupportedRevision()
    const [updated] = await tx
      .update(doctors)
      .set({
        ...patch.data,
        verificationStatus: "NEEDS_REVERIFICATION",
        lastVerifiedAt: null,
        updatedAt: new Date(),
        version: sql`${doctors.version} + 1`,
      })
      .where(
        and(
          eq(doctors.id, targetId),
          eq(doctors.version, baseVersion),
          eq(doctors.publicationStatus, "PUBLISHED"),
          isNull(doctors.deletedAt),
        ),
      )
      .returning({ id: doctors.id })
    if (!updated) throw targetConflict()
    return applied
  }

  if (
    target.data === "clinic_diagnostic" ||
    target.data === "hospital" ||
    target.data === "blood_bank" ||
    target.data === "pharmacy"
  ) {
    const patch = CorrectionPayloadSchemas[target.data].safeParse(
      revision.proposedPayload,
    )
    if (!patch.success || Object.keys(patch.data).length === 0)
      throw unsupportedRevision()
    const { address, googleMapsUrl, ...fields } = patch.data
    let locationId: string | null | undefined
    if (address !== undefined || googleMapsUrl !== undefined) {
      const [current] = await tx
        .select({
          upazilaId: healthcareFacilities.upazilaId,
          locationId: healthcareFacilities.locationId,
        })
        .from(healthcareFacilities)
        .where(
          and(
            eq(healthcareFacilities.id, targetId),
            eq(healthcareFacilities.version, baseVersion),
            eq(healthcareFacilities.facilityType, target.data),
            isNull(healthcareFacilities.deletedAt),
            eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
          ),
        )
        .for("update")
      if (!current) throw targetConflict()
      locationId = await resolveFacilityLocation(
        tx,
        current,
        current.upazilaId,
        { address, googleMapsUrl },
      )
    }
    const [updated] = await tx
      .update(healthcareFacilities)
      .set({
        ...fields,
        locationId,
        verificationStatus: "NEEDS_REVERIFICATION",
        lastVerifiedAt: null,
        updatedAt: new Date(),
        version: sql`${healthcareFacilities.version} + 1`,
      })
      .where(
        and(
          eq(healthcareFacilities.id, targetId),
          eq(healthcareFacilities.facilityType, target.data),
          eq(healthcareFacilities.version, baseVersion),
          eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
          isNull(healthcareFacilities.deletedAt),
        ),
      )
      .returning({ id: healthcareFacilities.id })
    if (!updated) throw targetConflict()
    return applied
  }

  if (target.data === "ambulance") {
    const patch = CorrectionPayloadSchemas.ambulance.safeParse(
      revision.proposedPayload,
    )
    if (!patch.success || Object.keys(patch.data).length === 0)
      throw unsupportedRevision()
    const { address, ...fields } = patch.data
    let locationId: string | null | undefined
    if (address !== undefined) {
      const [current] = await tx
        .select({
          upazilaId: ambulanceServices.upazilaId,
          locationId: ambulanceServices.locationId,
        })
        .from(ambulanceServices)
        .where(
          and(
            eq(ambulanceServices.id, targetId),
            eq(ambulanceServices.version, baseVersion),
            eq(ambulanceServices.publicationStatus, "PUBLISHED"),
            isNull(ambulanceServices.deletedAt),
          ),
        )
        .for("update")
      if (!current) throw targetConflict()
      locationId = await resolveFacilityLocation(
        tx,
        current,
        current.upazilaId,
        { address },
      )
    }
    const [updated] = await tx
      .update(ambulanceServices)
      .set({
        ...fields,
        locationId,
        verificationStatus: "NEEDS_REVERIFICATION",
        lastVerifiedAt: null,
        updatedAt: new Date(),
        version: sql`${ambulanceServices.version} + 1`,
      })
      .where(
        and(
          eq(ambulanceServices.id, targetId),
          eq(ambulanceServices.version, baseVersion),
          eq(ambulanceServices.publicationStatus, "PUBLISHED"),
          isNull(ambulanceServices.deletedAt),
        ),
      )
      .returning({ id: ambulanceServices.id })
    if (!updated) throw targetConflict()
    return applied
  }

  if (target.data === "emergency_contact") {
    const patch = CorrectionPayloadSchemas.emergency_contact.safeParse(
      revision.proposedPayload,
    )
    if (!patch.success || Object.keys(patch.data).length === 0)
      throw unsupportedRevision()
    const [updated] = await tx
      .update(emergencyContacts)
      .set({
        ...patch.data,
        lastVerifiedAt: null,
        verificationStatus: "NEEDS_REVERIFICATION",
        version: sql`${emergencyContacts.version} + 1`,
      })
      .where(
        and(
          eq(emergencyContacts.id, targetId),
          eq(emergencyContacts.version, baseVersion),
          isNull(emergencyContacts.deletedAt),
        ),
      )
      .returning({ id: emergencyContacts.id })
    if (!updated) throw targetConflict()
    return applied
  }

  if (target.data === "test_price") {
    const patch = CorrectionPayloadSchemas.test_price.safeParse(
      revision.proposedPayload,
    )
    if (!patch.success || !sourceId) throw unsupportedRevision()
    const [current] = await tx
      .select({ id: testPrices.id })
      .from(testPrices)
      .innerJoin(
        healthcareFacilities,
        eq(healthcareFacilities.id, testPrices.facilityId),
      )
      .where(
        and(
          eq(testPrices.id, targetId),
          isNull(testPrices.archivedAt),
          eq(testPrices.version, baseVersion),
          eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
          isNull(healthcareFacilities.deletedAt),
        ),
      )
      .for("update")
    if (!current) throw targetConflict()
    await updateTestPriceWithHistory(tx, {
      actorUserId,
      expectedVersion: baseVersion,
      newPriceBdt: patch.data.priceBdt,
      sourceId,
      testPriceId: current.id,
    })
    return applied
  }

  throw unsupportedRevision()
}

const FACILITY_TARGETS = [
  "clinic_diagnostic",
  "hospital",
  "blood_bank",
  "pharmacy",
] as const

function isFacilityTarget(
  type: string,
): type is (typeof FACILITY_TARGETS)[number] {
  return FACILITY_TARGETS.some((target) => target === type)
}

function unsupportedRevision() {
  return ApiError.conflict(
    "এই প্রস্তাব সরাসরি প্রকাশযোগ্য নয়। পর্যালোচনা ও তথ্য যাচাই প্রয়োজন।",
  )
}

function targetConflict() {
  return ApiError.conflict("মূল রেকর্ডটি পরিবর্তিত হয়েছে, অথবা আর প্রকাশিত নেই।")
}
