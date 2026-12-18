import { and, eq, sql } from "drizzle-orm"

import type { Database } from "../../db"
import { auditEvents, testPriceHistory, testPrices } from "../../db/schema"
import { ApiError } from "../../utils/apiError"

export async function updateTestPriceWithHistory(
  db: Database,
  input: {
    testPriceId: string
    expectedVersion: number
    newPriceBdt: string | null
    sourceId: string
    actorUserId: string
  },
) {
  if (input.newPriceBdt !== null && Number(input.newPriceBdt) < 0) {
    throw ApiError.badRequest("পরীক্ষার মূল্য ঋণাত্মক হতে পারবে না।")
  }

  return db.transaction(async (tx) => {
    const [current] = await tx
      .select({
        id: testPrices.id,
        priceBdt: testPrices.priceBdt,
        version: testPrices.version,
      })
      .from(testPrices)
      .where(eq(testPrices.id, input.testPriceId))
      .limit(1)

    if (!current) {
      throw ApiError.notFound("পরীক্ষার মূল্য রেকর্ডটি খুঁজে পাওয়া যায়নি।")
    }

    if (current.version !== input.expectedVersion) {
      throw ApiError.conflict(
        "এই মূল্য রেকর্ডটি ইতিমধ্যে অন্য একজন হালনাগাদ করেছেন। অনুগ্রহ করে রিফ্রেশ করুন।",
      )
    }

    const [updated] = await tx
      .update(testPrices)
      .set({
        priceBdt: input.newPriceBdt,
        sourceId: input.sourceId,
        lastVerifiedAt: new Date(),
        version: sql`${testPrices.version} + 1`,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(testPrices.id, input.testPriceId),
          eq(testPrices.version, input.expectedVersion),
        ),
      )
      .returning()

    if (!updated) {
      throw ApiError.conflict("সমসাময়িক আপডেটের কারণে মূল্য সংরক্ষণ করা যায়নি।")
    }

    await tx.insert(testPriceHistory).values({
      testPriceId: current.id,
      previousPriceBdt: current.priceBdt,
      newPriceBdt: input.newPriceBdt,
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
        newPriceBdt: input.newPriceBdt,
      },
    })

    return updated
  })
}
