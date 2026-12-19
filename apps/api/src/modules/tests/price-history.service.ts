import { and, eq, isNull, sql } from "drizzle-orm"

import type { Database } from "../../db"
import { auditEvents, testPriceHistory, testPrices } from "../../db/schema"
import { ApiError } from "../../utils/apiError"

export async function updateTestPriceWithHistory(
  tx: Pick<Database, "select" | "update" | "insert">,
  input: {
    testPriceId: string
    expectedVersion: number
    newPriceBdt?: string | null
    method?: string | null
    unit?: string | null
    sourceId: string
    actorUserId: string
    restoreArchived?: boolean
  },
) {
  if (input.newPriceBdt != null && Number(input.newPriceBdt) < 0) {
    throw ApiError.badRequest("পরীক্ষার মূল্য ঋণাত্মক হতে পারবে না।")
  }

  const [current] = await tx
    .select({
      id: testPrices.id,
      priceBdt: testPrices.priceBdt,
      method: testPrices.method,
      unit: testPrices.unit,
      sourceId: testPrices.sourceId,
      version: testPrices.version,
    })
    .from(testPrices)
    .where(
      and(
        eq(testPrices.id, input.testPriceId),
        input.restoreArchived ? undefined : isNull(testPrices.archivedAt),
      ),
    )
    .limit(1)

  if (!current) {
    throw ApiError.notFound("পরীক্ষার মূল্য রেকর্ডটি খুঁজে পাওয়া যায়নি।")
  }

  if (current.version !== input.expectedVersion) {
    throw ApiError.conflict(
      "এই মূল্য রেকর্ডটি ইতিমধ্যে অন্য একজন হালনাগাদ করেছেন। অনুগ্রহ করে রিফ্রেশ করুন।",
    )
  }

  const newPrice =
    input.newPriceBdt === undefined ? current.priceBdt : input.newPriceBdt
  const method = input.method === undefined ? current.method : input.method
  const unit = input.unit === undefined ? current.unit : input.unit
  const changedPrice =
    (newPrice === null ? null : Number(newPrice)) !==
    (current.priceBdt === null ? null : Number(current.priceBdt))
  const changedEvidence =
    input.restoreArchived ||
    changedPrice ||
    method !== current.method ||
    unit !== current.unit ||
    input.sourceId !== current.sourceId

  const [updated] = await tx
    .update(testPrices)
    .set({
      priceBdt: newPrice,
      archivedAt: input.restoreArchived ? null : undefined,
      method,
      unit,
      sourceId: input.sourceId,
      ...(changedEvidence
        ? { lastVerifiedAt: null, verificationStatus: "PENDING" }
        : {}),
      version: sql`${testPrices.version} + 1`,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(testPrices.id, input.testPriceId),
        eq(testPrices.version, input.expectedVersion),
        input.restoreArchived ? undefined : isNull(testPrices.archivedAt),
      ),
    )
    .returning()

  if (!updated) {
    throw ApiError.conflict("সমসাময়িক আপডেটের কারণে মূল্য সংরক্ষণ করা যায়নি।")
  }

  if (changedPrice)
    await tx.insert(testPriceHistory).values({
      testPriceId: current.id,
      previousPriceBdt: current.priceBdt,
      newPriceBdt: newPrice,
      sourceId: input.sourceId,
      changedByUserId: input.actorUserId,
    })

  await tx.insert(auditEvents).values({
    actorUserId: input.actorUserId,
    action: "TEST_PRICE_UPDATED",
    entityType: "test_price",
    entityId: current.id,
    metadata: {
      previousPriceBdt: current.priceBdt,
      newPriceBdt: newPrice,
    },
  })

  return updated
}
