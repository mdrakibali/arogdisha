import type {
  AdminSourceInput,
  AdminVerificationInput,
} from "@arogdisha/contracts"
import { desc, eq } from "drizzle-orm"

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

export async function listInformationSources(db: Database) {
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
  actorUserId: string,
  input: AdminSourceInput,
) {
  return db.transaction(async (tx) => {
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
      actorUserId,
      action: "SOURCE_CREATED",
      entityType: "information_source",
      entityId: created?.id ?? null,
    })

    return created
  })
}

export async function executeVerificationDecision(
  db: Database,
  actorUserId: string,
  input: AdminVerificationInput,
) {
  return db.transaction(async (tx) => {
    const now = new Date()
    let updatedId: string | undefined

    if (input.entityType === "doctor") {
      const [row] = await tx
        .update(doctors)
        .set({ verificationStatus: input.verificationStatus, updatedAt: now })
        .where(eq(doctors.id, input.entityId))
        .returning({ id: doctors.id })
      updatedId = row?.id
    } else if (input.entityType === "facility") {
      const [row] = await tx
        .update(healthcareFacilities)
        .set({
          verificationStatus: input.verificationStatus,
          sourceId: input.sourceId ?? undefined,
          lastVerifiedAt: now,
          updatedAt: now,
        })
        .where(eq(healthcareFacilities.id, input.entityId))
        .returning({ id: healthcareFacilities.id })
      updatedId = row?.id
    } else if (input.entityType === "ambulance") {
      const [row] = await tx
        .update(ambulanceServices)
        .set({
          verificationStatus: input.verificationStatus,
          sourceId: input.sourceId ?? undefined,
          lastVerifiedAt: now,
          updatedAt: now,
        })
        .where(eq(ambulanceServices.id, input.entityId))
        .returning({ id: ambulanceServices.id })
      updatedId = row?.id
    } else if (input.entityType === "test_price") {
      const [row] = await tx
        .update(testPrices)
        .set({
          verificationStatus: input.verificationStatus,
          sourceId: input.sourceId ?? undefined,
          lastVerifiedAt: now,
          updatedAt: now,
        })
        .where(eq(testPrices.id, input.entityId))
        .returning({ id: testPrices.id })
      updatedId = row?.id
    } else if (input.entityType === "emergency_contact") {
      const [row] = await tx
        .update(emergencyContacts)
        .set({
          sourceId: input.sourceId ?? undefined,
          lastVerifiedAt: now,
        })
        .where(eq(emergencyContacts.id, input.entityId))
        .returning({ id: emergencyContacts.id })
      updatedId = row?.id
    }

    if (!updatedId) throw ApiError.notFound("সংশ্লিষ্ট রেকর্ড খুঁজে পাওয়া যায়নি।")

    await tx.insert(moderationDecisions).values({
      entityType: input.entityType,
      entityId: input.entityId,
      moderatorUserId: actorUserId,
      decision: input.verificationStatus,
      reason: input.reason,
    })

    await tx.insert(auditEvents).values({
      actorUserId,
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
