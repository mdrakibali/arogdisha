import type {
  AdminMedicalTestInput,
  AdminTestPriceUpsert,
} from "@arogdisha/contracts"
import { generateSlug } from "@arogdisha/utils"
import { and, asc, desc, eq, isNull, sql } from "drizzle-orm"

import type { Database } from "../../../db"
import {
  auditEvents,
  healthcareFacilities,
  medicalTests,
  testPriceHistory,
  testPrices,
  informationSources,
} from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"
import { updateTestPriceWithHistory } from "../../tests/price-history.service"
import { medicalTestFields } from "./admin-catalog.service"
import {
  assertDirectoryScope,
  facilityScopeCategory,
  type DirectoryActor,
} from "./directory-scope"

export async function createAdminMedicalTest(
  db: Database,
  actor: DirectoryActor,
  input: AdminMedicalTestInput,
) {
  return db.transaction(async (tx) => {
    await assertDirectoryScope(tx, actor)
    const [created] = await tx
      .insert(medicalTests)
      .values({
        slug: generateSlug(input.name, "test"),
        category: input.category,
        name: input.name,
        shortName: input.shortName ?? null,
        keywords: input.keywords ?? null,
      })
      .returning(medicalTestFields)

    await tx.insert(auditEvents).values({
      actorUserId: actor.id,
      action: "MEDICAL_TEST_CREATED",
      entityType: "medical_test",
      entityId: created?.id ?? null,
    })

    if (!created) throw ApiError.internal("পরীক্ষা তৈরি করা যায়নি।")
    return created
  })
}

export async function upsertAdminTestPrice(
  db: Database,
  actor: DirectoryActor,
  input: AdminTestPriceUpsert,
) {
  return db.transaction(async (tx) => {
    const [facility] = await tx
      .select({
        facilityType: healthcareFacilities.facilityType,
        upazilaId: healthcareFacilities.upazilaId,
      })
      .from(healthcareFacilities)
      .where(
        and(
          eq(healthcareFacilities.id, input.facilityId),
          isNull(healthcareFacilities.deletedAt),
        ),
      )
      .limit(1)
      .for("share")
    if (!facility) throw ApiError.notFound("প্রতিষ্ঠান খুঁজে পাওয়া যায়নি।")
    if (
      facility.facilityType !== "hospital" &&
      facility.facilityType !== "clinic_diagnostic"
    ) {
      throw ApiError.badRequest(
        "শুধুমাত্র হাসপাতাল বা ক্লিনিকের পরীক্ষার মূল্য যুক্ত করা যাবে।",
      )
    }

    await assertDirectoryScope(tx, actor, {
      upazilaId: facility.upazilaId,
      category: facilityScopeCategory(facility.facilityType),
    })

    const [test] = await tx
      .select({ id: medicalTests.id })
      .from(medicalTests)
      .where(
        and(eq(medicalTests.id, input.testId), isNull(medicalTests.archivedAt)),
      )
      .for("share")
    if (!test) throw ApiError.notFound("পরীক্ষাটি খুঁজে পাওয়া যায়নি।")
    const [source] = await tx
      .select({ id: informationSources.id })
      .from(informationSources)
      .where(eq(informationSources.id, input.sourceId))
    if (!source) throw ApiError.badRequest("অবৈধ তথ্যসূত্র।")

    const [existing] = await tx
      .select({
        id: testPrices.id,
        version: testPrices.version,
        archivedAt: testPrices.archivedAt,
      })
      .from(testPrices)
      .where(
        and(
          eq(testPrices.facilityId, input.facilityId),
          eq(testPrices.testId, input.testId),
        ),
      )
      .limit(1)

    if (existing) {
      if (input.expectedVersion === undefined && !existing.archivedAt) {
        throw ApiError.conflict("মূল্যের সর্বশেষ সংস্করণ প্রদান করুন।")
      }
      return updateTestPriceWithHistory(tx, {
        testPriceId: existing.id,
        expectedVersion: input.expectedVersion ?? existing.version,
        restoreArchived: Boolean(existing.archivedAt),
        newPriceBdt: input.priceBdt,
        method: input.method,
        unit: input.unit,
        sourceId: input.sourceId,
        actorUserId: actor.id,
      })
    }
    if (input.expectedVersion !== undefined) {
      throw ApiError.conflict("পরীক্ষার মূল্য রেকর্ডটি খুঁজে পাওয়া যায়নি।")
    }

    const [created] = await tx
      .insert(testPrices)
      .values({
        facilityId: input.facilityId,
        facilityType: facility.facilityType,
        testId: input.testId,
        method: input.method ?? null,
        unit: input.unit ?? null,
        priceBdt: input.priceBdt ?? null,
        sourceId: input.sourceId,
        verificationStatus: "PENDING",
      })
      .onConflictDoNothing({
        target: [testPrices.facilityId, testPrices.testId],
      })
      .returning()
    if (!created) throw ApiError.conflict("পরীক্ষার মূল্য ইতিমধ্যে সংরক্ষিত হয়েছে।")

    await tx.insert(auditEvents).values({
      actorUserId: actor.id,
      action: "TEST_PRICE_CREATED",
      entityType: "test_price",
      entityId: created.id,
    })

    return created
  })
}

export async function listAdminTestPriceHistory(
  db: Database,
  testPriceId: string,
  actor: DirectoryActor,
) {
  const [facility] = await db
    .select({
      facilityType: healthcareFacilities.facilityType,
      upazilaId: healthcareFacilities.upazilaId,
    })
    .from(testPrices)
    .innerJoin(
      healthcareFacilities,
      eq(testPrices.facilityId, healthcareFacilities.id),
    )
    .where(
      and(
        eq(testPrices.id, testPriceId),
        isNull(healthcareFacilities.deletedAt),
      ),
    )
    .limit(1)
  if (!facility) throw ApiError.notFound("পরীক্ষার মূল্য রেকর্ডটি খুঁজে পাওয়া যায়নি।")
  await assertDirectoryScope(db, actor, {
    upazilaId: facility.upazilaId,
    category: facilityScopeCategory(facility.facilityType),
  })

  const rows = await db
    .select()
    .from(testPriceHistory)
    .where(eq(testPriceHistory.testPriceId, testPriceId))
    .orderBy(desc(testPriceHistory.recordedAt))
    .limit(50)

  return rows.map((r) => ({
    ...r,
    recordedAt: r.recordedAt.toISOString(),
  }))
}

export async function listAdminMedicalTests(db: Database) {
  return db
    .select(medicalTestFields)
    .from(medicalTests)
    .where(isNull(medicalTests.archivedAt))
    .orderBy(asc(medicalTests.name))
}

export async function archiveAdminTestPrice(
  db: Database,
  actor: DirectoryActor,
  id: string,
  reason?: string,
) {
  return db.transaction(async (tx) => {
    const [price] = await tx
      .select({
        upazilaId: healthcareFacilities.upazilaId,
        facilityType: healthcareFacilities.facilityType,
      })
      .from(testPrices)
      .innerJoin(
        healthcareFacilities,
        eq(healthcareFacilities.id, testPrices.facilityId),
      )
      .where(
        and(
          eq(testPrices.id, id),
          isNull(testPrices.archivedAt),
          isNull(healthcareFacilities.deletedAt),
        ),
      )
      .for("update")
    if (!price) throw ApiError.notFound()
    await assertDirectoryScope(tx, actor, {
      upazilaId: price.upazilaId,
      category: facilityScopeCategory(price.facilityType),
    })
    await tx
      .update(testPrices)
      .set({
        archivedAt: new Date(),
        lastVerifiedAt: null,
        verificationStatus: "NEEDS_REVERIFICATION",
        version: sql`${testPrices.version} + 1`,
        updatedAt: new Date(),
      })
      .where(eq(testPrices.id, id))
    await tx.insert(auditEvents).values({
      actorUserId: actor.id,
      entityId: id,
      entityType: "test_price",
      action: "TEST_PRICE_ARCHIVED",
      ...(reason ? { metadata: { reason } } : {}),
    })
    return { id, archived: true as const }
  })
}
