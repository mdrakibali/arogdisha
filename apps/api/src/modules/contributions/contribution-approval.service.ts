import {
  AdminDoctorInputSchema,
  AdminFacilityInputSchema,
  ContributionTargetEntityTypeSchema,
} from "@arogdisha/contracts"
import { and, eq, isNull, sql } from "drizzle-orm"
import { z } from "zod"

import type { Database } from "../../db"
import {
  doctors,
  healthcareFacilities,
  testPrices,
  type contributions,
  type stagedRevisions,
} from "../../db/schema"
import { ApiError } from "../../utils/apiError"
import { updateTestPriceWithHistory } from "../tests/price-history.service"

const doctorPatchSchema = AdminDoctorInputSchema.pick({
  fullName: true,
  degrees: true,
  bmdcRegistration: true,
  workplace: true,
})
  .partial()
  .strict()

const facilityPatchSchema = AdminFacilityInputSchema.pick({
  name: true,
  phonePrimary: true,
  phoneSecondary: true,
  email: true,
  overview: true,
  openingHours: true,
  dghsCode: true,
  licenseNo: true,
})
  .partial()
  .strict()

const pricePatchSchema = z
  .object({
    priceBdt: z
      .union([z.string(), z.number()])
      .transform(String)
      .pipe(z.string().regex(/^\d{1,10}(\.\d{1,2})?$/))
      .nullable(),
  })
  .strict()

export async function applyContributionRevision(
  tx: Pick<Database, "select" | "insert" | "update">,
  row: typeof contributions.$inferSelect,
  revision: typeof stagedRevisions.$inferSelect,
  actorUserId: string,
  sourceId?: string,
): Promise<void> {
  const target = ContributionTargetEntityTypeSchema.safeParse(
    row.targetEntityType,
  )
  if (!target.success || !row.targetEntityId) throw unsupportedRevision()
  const targetId = row.targetEntityId
  const baseVersion = revision.baseVersion

  if (target.data === "doctor") {
    const patch = doctorPatchSchema.safeParse(revision.proposedPayload)
    if (!patch.success || Object.keys(patch.data).length === 0)
      throw unsupportedRevision()
    const [updated] = await tx
      .update(doctors)
      .set({
        ...patch.data,
        verificationStatus: "NEEDS_REVERIFICATION",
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
    return
  }

  if (
    target.data === "clinic_diagnostic" ||
    target.data === "hospital" ||
    target.data === "blood_bank" ||
    target.data === "pharmacy"
  ) {
    const patch = facilityPatchSchema.safeParse(revision.proposedPayload)
    if (!patch.success || Object.keys(patch.data).length === 0)
      throw unsupportedRevision()
    const [updated] = await tx
      .update(healthcareFacilities)
      .set({
        ...patch.data,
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
    return
  }

  if (target.data === "test_price") {
    const patch = pricePatchSchema.safeParse(revision.proposedPayload)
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
    return
  }

  throw unsupportedRevision()
}

function unsupportedRevision() {
  return ApiError.conflict(
    "এই প্রস্তাব সরাসরি প্রকাশযোগ্য নয়। পর্যালোচনা ও তথ্য যাচাই প্রয়োজন।",
  )
}

function targetConflict() {
  return ApiError.conflict("মূল রেকর্ডটি পরিবর্তিত হয়েছে, অথবা আর প্রকাশিত নেই।")
}
