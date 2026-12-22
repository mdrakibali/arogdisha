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
  const contributorId = "contributor-thakurgaon-01"
  const [existingUser] = await tx
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, contributorId))
    .limit(1)

  if (!existingUser) {
    await tx.insert(users).values({
      id: contributorId,
      name: "রাশেদুল ইসলাম",
      email: "rashedul.thakurgaon@arogdisha.test",
      emailVerified: true,
      role: "USER",
      status: "ACTIVE",
    })
  }

  const [doctor] = await tx
    .select({ id: doctors.id })
    .from(doctors)
    .where(
      and(eq(doctors.slug, "dr-mahbubur-rahman"), isNull(doctors.deletedAt)),
    )
    .limit(1)

  if (doctor) {
    const existingReviews = await tx
      .select({ id: reviews.id })
      .from(reviews)
      .where(
        and(
          eq(reviews.authorUserId, contributorId),
          eq(reviews.targetType, "doctor"),
          eq(reviews.targetId, doctor.id),
          isNull(reviews.deletedAt),
        ),
      )
      .limit(1)

    if (existingReviews.length === 0) {
      await tx.insert(reviews).values({
        authorUserId: contributorId,
        targetType: "doctor",
        targetId: doctor.id,
        rating: 5,
        visitContext: "সন্ধ্যাকালীন চেম্বার পরিদর্শন",
        comment:
          "চিকিৎসক মনোযোগ দিয়ে রোগীর কথা শোনেন এবং সিরিয়াল ব্যবস্থাপনা শৃঙ্খলাপূর্ণ।",
        status: "APPROVED",
        publishedAt: new Date(),
      })
    }
  }

  const existingContrib = await tx
    .select({ id: contributions.id })
    .from(contributions)
    .where(eq(contributions.submittedByUserId, contributorId))
    .limit(1)

  if (existingContrib.length === 0) {
    const [contrib] = await tx
      .insert(contributions)
      .values({
        submittedByUserId: contributorId,
        category: "correction",
        targetEntityType: "doctor",
        targetEntityId: doctor?.id ?? null,
        status: "PENDING",
        sourceNote: "চেম্বার সময়ের হালনাগাদ তথ্য",
        version: 1,
      })
      .returning({ id: contributions.id })

    if (contrib) {
      await tx.insert(stagedRevisions).values({
        contributionId: contrib.id,
        baseVersion: 1,
        proposedPayload: {
          workplace: "ঠাকুরগাঁও ২৫০ শয্যাবিশিষ্ট জেনারেল হাসপাতাল",
        },
        diffSummary: { changedFields: ["workplace"] },
      })
    }
  }
}
