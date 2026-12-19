import { and, eq, isNull } from "drizzle-orm"
import type { NodePgQueryResultHKT } from "drizzle-orm/node-postgres"
import type { PgTransaction } from "drizzle-orm/pg-core"

import {
  contributions,
  doctors,
  reviews,
  stagedRevisions,
  users,
} from "./schema"

type SeedTx = PgTransaction<
  NodePgQueryResultHKT,
  Record<string, never>,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any
>

export async function seedPhase08SampleFixtures(tx: SeedTx): Promise<void> {
  const sampleUserId = "sample-user-phase08"
  const [existingUser] = await tx
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, sampleUserId))
    .limit(1)

  if (!existingUser) {
    await tx.insert(users).values({
      id: sampleUserId,
      name: "নমুনা ব্যবহারকারী",
      email: "sample-user@arogdisha.test",
      emailVerified: true,
      role: "USER",
      status: "ACTIVE",
    })
  }

  const [sampleDoc] = await tx
    .select({ id: doctors.id })
    .from(doctors)
    .where(and(eq(doctors.slug, "sample-doctor-1"), isNull(doctors.deletedAt)))
    .limit(1)

  if (sampleDoc) {
    const existingReviews = await tx
      .select({ id: reviews.id })
      .from(reviews)
      .where(
        and(
          eq(reviews.authorUserId, sampleUserId),
          eq(reviews.targetType, "doctor"),
          eq(reviews.targetId, sampleDoc.id),
          isNull(reviews.deletedAt),
        ),
      )
      .limit(1)

    if (existingReviews.length === 0) {
      await tx.insert(reviews).values({
        authorUserId: sampleUserId,
        targetType: "doctor",
        targetId: sampleDoc.id,
        rating: 5,
        visitContext: "নমুনা চেম্বার পরিদর্শন",
        comment: "উন্নয়ন পরীক্ষার জন্য অনুমোদিত নমুনা রিভিউ।",
        status: "APPROVED",
        publishedAt: new Date(),
      })
    }
  }

  const existingContrib = await tx
    .select({ id: contributions.id })
    .from(contributions)
    .where(eq(contributions.submittedByUserId, sampleUserId))
    .limit(1)

  if (existingContrib.length === 0) {
    const [contrib] = await tx
      .insert(contributions)
      .values({
        submittedByUserId: sampleUserId,
        category: "correction",
        targetEntityType: "doctor",
        targetEntityId: sampleDoc?.id ?? null,
        status: "PENDING",
        sourceNote: "নমুনা তথ্য সংশোধন প্রস্তাব",
        version: 1,
      })
      .returning({ id: contributions.id })

    if (contrib) {
      await tx.insert(stagedRevisions).values({
        contributionId: contrib.id,
        baseVersion: 1,
        proposedPayload: {
          workplace: "ঠাকুরগাঁও সদর হাসপাতাল (নমুনা সংশোধন)",
        },
        diffSummary: { changedFields: ["workplace"] },
      })
    }
  }
}
