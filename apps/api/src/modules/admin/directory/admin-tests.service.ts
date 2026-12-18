import type {
  AdminMedicalTestInput,
  AdminTestPriceUpsert,
} from "@arogdisha/contracts"
import { generateSlug } from "@arogdisha/utils"
import { and, asc, desc, eq } from "drizzle-orm"

import type { Database } from "../../../db"
import {
  auditEvents,
  healthcareFacilities,
  medicalTests,
  testPriceHistory,
  testPrices,
} from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"
import { updateTestPriceWithHistory } from "../../tests/price-history.service"

export async function createAdminMedicalTest(
  db: Database,
  actorUserId: string,
  input: AdminMedicalTestInput,
) {
  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(medicalTests)
      .values({
        slug: generateSlug(input.name, "test"),
        category: input.category,
        name: input.name,
        shortName: input.shortName ?? null,
        keywords: input.keywords ?? null,
      })
      .returning()

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "MEDICAL_TEST_CREATED",
      entityType: "medical_test",
      entityId: created?.id ?? null,
    })

    return created
  })
}

export async function upsertAdminTestPrice(
  db: Database,
  actorUserId: string,
  input: AdminTestPriceUpsert,
) {
  const [fac] = await db
    .select({ id: healthcareFacilities.id, facilityType: healthcareFacilities.facilityType })
    .from(healthcareFacilities)
    .where(eq(healthcareFacilities.id, input.facilityId))
    .limit(1)
  if (!fac) throw ApiError.notFound("প্রতিষ্ঠান খুঁজে পাওয়া যায়নি।")
  if (fac.facilityType !== "hospital" && fac.facilityType !== "clinic_diagnostic") {
    throw ApiError.badRequest("শুধুমাত্র হাসপাতাল বা ক্লিনিকের পরীক্ষার মূল্য যুক্ত করা যাবে।")
  }

  const [existing] = await db
    .select({ id: testPrices.id, version: testPrices.version })
    .from(testPrices)
    .where(
      and(
        eq(testPrices.facilityId, input.facilityId),
        eq(testPrices.testId, input.testId),
      ),
    )
    .limit(1)

  if (existing) {
    return updateTestPriceWithHistory(db, {
      testPriceId: existing.id,
      expectedVersion: input.expectedVersion ?? existing.version,
      newPriceBdt: input.priceBdt ?? null,
      sourceId: input.sourceId,
      actorUserId,
    })
  }

  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(testPrices)
      .values({
        facilityId: input.facilityId,
        facilityType: fac.facilityType,
        testId: input.testId,
        method: input.method ?? null,
        unit: input.unit ?? null,
        priceBdt: input.priceBdt ?? null,
        sourceId: input.sourceId,
        verificationStatus: "PENDING",
      })
      .returning()

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "TEST_PRICE_CREATED",
      entityType: "test_price",
      entityId: created?.id ?? null,
    })

    return created
  })
}

export async function listAdminTestPriceHistory(
  db: Database,
  testPriceId: string,
) {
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
  return db.select().from(medicalTests).orderBy(asc(medicalTests.name))
}
