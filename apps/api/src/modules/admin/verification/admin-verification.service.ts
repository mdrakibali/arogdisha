import type {
  AdminSourceInput,
  AdminVerificationInput,
} from "@arogdisha/contracts"
import { and, desc, eq, isNull, sql } from "drizzle-orm"

import type { Database } from "../../../db"
import {
  ambulanceServices,
  auditEvents,
  doctors,
  emergencyContacts,
  healthcareFacilities,
  informationSources,
  moderationDecisions,
  testPrices,
} from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"
import {
  assertDirectoryScope,
  facilityScopeCategory,
  type DirectoryActor,
} from "../directory/directory-scope"

export async function listInformationSources(
  db: Database,
  actor: DirectoryActor,
) {
  await assertDirectoryScope(db, actor)
  const rows = await db
    .select()
    .from(informationSources)
    .orderBy(desc(informationSources.createdAt))
    .limit(100)

  return rows.map((r) => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
  }))
}

export async function createInformationSource(
  db: Database,
  actor: DirectoryActor,
  input: AdminSourceInput,
) {
  return db.transaction(async (tx) => {
    await assertDirectoryScope(tx, actor)
    const [created] = await tx
      .insert(informationSources)
      .values({
        sourceType: input.sourceType,
        name: input.name,
        sourceUrl: input.sourceUrl ?? null,
        notes: input.notes ?? null,
      })
      .returning()

    await tx.insert(auditEvents).values({
      actorUserId: actor.id,
      action: "SOURCE_CREATED",
      entityType: "information_source",
      entityId: created?.id ?? null,
    })

    if (!created) throw ApiError.internal("তথ্যসূত্র সংরক্ষণ করা যায়নি।")
    return { ...created, createdAt: created.createdAt.toISOString() }
  })
}

function assertVerificationSource(
  verifiedAt: Date | null,
  suppliedSource: string | null | undefined,
  existingSource: string | null,
) {
  const source = suppliedSource === undefined ? existingSource : suppliedSource
  if (verifiedAt && !source) {
    throw ApiError.badRequest("যাচাইকরণের জন্য তথ্যসূত্র নির্বাচন করুন।")
  }
}

export async function executeVerificationDecision(
  db: Database,
  actor: DirectoryActor,
  input: AdminVerificationInput,
) {
  return db.transaction(async (tx) => {
    const now = new Date()
    let updatedId: string | undefined

    const lastVerifiedAt = input.verificationStatus === "VERIFIED" ? now : null
    const sourceId = input.sourceId
    const update = {
      verificationStatus: input.verificationStatus,
      sourceId,
      lastVerifiedAt,
      updatedAt: now,
    }
    if (input.entityType === "doctor") {
      await assertDirectoryScope(tx, actor, { category: "doctor" })
      const [row] = await tx
        .update(doctors)
        .set({
          verificationStatus: input.verificationStatus,
          version: sql`${doctors.version} + 1`,
          updatedAt: now,
        })
        .where(and(eq(doctors.id, input.entityId), isNull(doctors.deletedAt)))
        .returning({ id: doctors.id })
      updatedId = row?.id
    } else if (input.entityType === "facility") {
      const [facility] = await tx
        .select({
          upazilaId: healthcareFacilities.upazilaId,
          type: healthcareFacilities.facilityType,
          sourceId: healthcareFacilities.sourceId,
        })
        .from(healthcareFacilities)
        .where(
          and(
            eq(healthcareFacilities.id, input.entityId),
            isNull(healthcareFacilities.deletedAt),
          ),
        )
        .for("update")
      if (!facility) throw ApiError.notFound()
      await assertDirectoryScope(tx, actor, {
        upazilaId: facility.upazilaId,
        category: facilityScopeCategory(facility.type),
      })
      assertVerificationSource(lastVerifiedAt, sourceId, facility.sourceId)
      const [row] = await tx
        .update(healthcareFacilities)
        .set({ ...update, version: sql`${healthcareFacilities.version} + 1` })
        .where(eq(healthcareFacilities.id, input.entityId))
        .returning({ id: healthcareFacilities.id })
      updatedId = row?.id
    } else if (input.entityType === "ambulance") {
      const [ambulance] = await tx
        .select({
          upazilaId: ambulanceServices.upazilaId,
          sourceId: ambulanceServices.sourceId,
        })
        .from(ambulanceServices)
        .where(
          and(
            eq(ambulanceServices.id, input.entityId),
            isNull(ambulanceServices.deletedAt),
          ),
        )
        .for("update")
      if (!ambulance) throw ApiError.notFound()
      await assertDirectoryScope(tx, actor, {
        upazilaId: ambulance.upazilaId,
        category: "ambulance",
      })
      assertVerificationSource(lastVerifiedAt, sourceId, ambulance.sourceId)
      const [row] = await tx
        .update(ambulanceServices)
        .set({ ...update, version: sql`${ambulanceServices.version} + 1` })
        .where(eq(ambulanceServices.id, input.entityId))
        .returning({ id: ambulanceServices.id })
      updatedId = row?.id
    } else if (input.entityType === "test_price") {
      const [price] = await tx
        .select({
          upazilaId: healthcareFacilities.upazilaId,
          type: testPrices.facilityType,
          sourceId: testPrices.sourceId,
        })
        .from(testPrices)
        .innerJoin(
          healthcareFacilities,
          eq(testPrices.facilityId, healthcareFacilities.id),
        )
        .where(
          and(
            eq(testPrices.id, input.entityId),
            isNull(healthcareFacilities.deletedAt),
          ),
        )
        .for("update")
      if (!price) throw ApiError.notFound()
      await assertDirectoryScope(tx, actor, {
        upazilaId: price.upazilaId,
        category: facilityScopeCategory(price.type),
      })
      assertVerificationSource(lastVerifiedAt, sourceId, price.sourceId)
      const [row] = await tx
        .update(testPrices)
        .set({ ...update, version: sql`${testPrices.version} + 1` })
        .where(eq(testPrices.id, input.entityId))
        .returning({ id: testPrices.id })
      updatedId = row?.id
    } else if (input.entityType === "emergency_contact") {
      const [contact] = await tx
        .select({
          upazilaId: emergencyContacts.upazilaId,
          sourceId: emergencyContacts.sourceId,
        })
        .from(emergencyContacts)
        .where(eq(emergencyContacts.id, input.entityId))
        .for("update")
      if (!contact) throw ApiError.notFound()
      await assertDirectoryScope(tx, actor, { upazilaId: contact.upazilaId })
      assertVerificationSource(lastVerifiedAt, sourceId, contact.sourceId)
      const [row] = await tx
        .update(emergencyContacts)
        .set({ sourceId, lastVerifiedAt, version: sql`${emergencyContacts.version} + 1` })
        .where(eq(emergencyContacts.id, input.entityId))
        .returning({ id: emergencyContacts.id })
      updatedId = row?.id
    }

    if (!updatedId) throw ApiError.notFound("সংশ্লিষ্ট রেকর্ড খুঁজে পাওয়া যায়নি।")

    await tx.insert(moderationDecisions).values({
      entityType: input.entityType,
      entityId: input.entityId,
      moderatorUserId: actor.id,
      decision: input.verificationStatus,
      reason: input.reason,
    })

    await tx.insert(auditEvents).values({
      actorUserId: actor.id,
      action: `VERIFY_${input.verificationStatus}`,
      entityType: input.entityType,
      entityId: input.entityId,
    })

    return {
      entityType: input.entityType,
      entityId: input.entityId,
      verificationStatus: input.verificationStatus,
    }
  })
}
