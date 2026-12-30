import { DONATION_GAP_DAYS, type BloodDonorQuery } from "@arogdisha/contracts"
import { and, desc, eq, sql } from "drizzle-orm"

import type { Database } from "../../db"
import { bloodDonors, upazilas, users } from "../../db/schema"
import { safeProfileImage } from "../../utils/profile-image"
import { todayDhaka } from "../../utils/today-dhaka"

const readyOn = sql<
  string | null
>`case when ${bloodDonors.lastDonatedOn} + ${DONATION_GAP_DAYS}::int > ${todayDhaka} then to_char(${bloodDonors.lastDonatedOn} + ${DONATION_GAP_DAYS}::int, 'YYYY-MM-DD') end`

/** The usual gap since the last donation has passed, or there was none. */
export const canGiveToday = sql`coalesce(${bloodDonors.lastDonatedOn} + ${DONATION_GAP_DAYS}::int <= ${todayDhaka}, true)`

/** Wants to be called, and the account has not been stopped by an admin. */
export const isListed = and(
  eq(bloodDonors.isAvailable, true),
  eq(users.status, "ACTIVE"),
)

export async function selectDonors(
  db: Database,
  { bloodGroup, ready, upazila }: BloodDonorQuery,
  page: { limit: number; offset: number },
) {
  const where = and(
    isListed,
    bloodGroup ? eq(bloodDonors.bloodGroup, bloodGroup) : undefined,
    upazila ? eq(upazilas.slug, upazila) : undefined,
    ready ? canGiveToday : undefined,
  )
  const rows = await db
    .select({
      id: bloodDonors.id,
      displayName: bloodDonors.displayName,
      image: sql<
        string | null
      >`case when ${bloodDonors.showPhoto} then ${users.image} end`,
      bloodGroup: bloodDonors.bloodGroup,
      upazilaName: upazilas.name,
      readyOn,
    })
    .from(bloodDonors)
    .innerJoin(upazilas, eq(upazilas.id, bloodDonors.upazilaId))
    .innerJoin(users, eq(users.id, bloodDonors.userId))
    .where(where)
    // People who can give today come first.
    .orderBy(
      sql`${readyOn} nulls first`,
      desc(bloodDonors.updatedAt),
      bloodDonors.id,
    )
    .limit(page.limit)
    .offset(page.offset)
  const [count] = await db
    .select({ total: sql<number>`cast(count(*) as int)` })
    .from(bloodDonors)
    .innerJoin(upazilas, eq(upazilas.id, bloodDonors.upazilaId))
    .innerJoin(users, eq(users.id, bloodDonors.userId))
    .where(where)
  const items = rows.map(({ image, ...row }) => ({
    ...row,
    imageUrl: safeProfileImage(image),
  }))
  return { items, total: count?.total ?? 0 }
}
