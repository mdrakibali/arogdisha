import {
  DONATION_GAP_DAYS,
  RED_CELL_DONORS,
  type BloodDonorInput,
  type BloodDonorQuery,
  type BloodGroup,
  type MyBloodDonor,
} from "@arogdisha/contracts"
import { and, desc, eq, gte, inArray, ne, sql, type SQL } from "drizzle-orm"

import type { Database } from "../../db"
import { bloodDonors, donorContactViews, upazilas } from "../../db/schema"
import { ApiError } from "../../utils/apiError"
import { buildPaginationMeta, getPaginationParams } from "../../utils/paginate"
import { findUpazilaId } from "../geography/geography.service"
import { notifyUsers } from "../notifications/notifications.service"

const CONTACTS_PER_DAY = 10
const MAX_ALERTS = 50

const todayDhaka = sql`(now() at time zone 'Asia/Dhaka')::date`
const readyOn = sql<
  string | null
>`case when ${bloodDonors.lastDonatedOn} + ${DONATION_GAP_DAYS}::int > ${todayDhaka} then to_char(${bloodDonors.lastDonatedOn} + ${DONATION_GAP_DAYS}::int, 'YYYY-MM-DD') end`

export async function getMyDonorProfile(
  db: Database,
  userId: string,
): Promise<MyBloodDonor | null> {
  const [row] = await db
    .select({
      displayName: bloodDonors.displayName,
      bloodGroup: bloodDonors.bloodGroup,
      upazilaSlug: upazilas.slug,
      phone: bloodDonors.phone,
      lastDonatedOn: bloodDonors.lastDonatedOn,
      isAvailable: bloodDonors.isAvailable,
    })
    .from(bloodDonors)
    .innerJoin(upazilas, eq(upazilas.id, bloodDonors.upazilaId))
    .where(eq(bloodDonors.userId, userId))
  return row ?? null
}

export async function saveMyDonorProfile(
  db: Database,
  userId: string,
  { upazilaSlug, ...input }: BloodDonorInput,
) {
  const values = {
    ...input,
    upazilaId: await findUpazilaId(db, upazilaSlug),
    updatedAt: new Date(),
  }
  await db
    .insert(bloodDonors)
    .values({ userId, ...values })
    .onConflictDoUpdate({ target: bloodDonors.userId, set: values })
}

export async function removeMyDonorProfile(db: Database, userId: string) {
  await db.delete(bloodDonors).where(eq(bloodDonors.userId, userId))
}

export async function listBloodDonors(db: Database, query: BloodDonorQuery) {
  const { page, limit, offset } = getPaginationParams(query)
  const conditions: SQL[] = [eq(bloodDonors.isAvailable, true)]
  if (query.bloodGroup)
    conditions.push(eq(bloodDonors.bloodGroup, query.bloodGroup))
  if (query.upazila) conditions.push(eq(upazilas.slug, query.upazila))
  const where = and(...conditions)

  const rows = await db
    .select({
      id: bloodDonors.id,
      displayName: bloodDonors.displayName,
      bloodGroup: bloodDonors.bloodGroup,
      upazilaName: upazilas.name,
      readyOn,
    })
    .from(bloodDonors)
    .innerJoin(upazilas, eq(upazilas.id, bloodDonors.upazilaId))
    .where(where)
    // People who can give today come first.
    .orderBy(sql`${readyOn} nulls first`, desc(bloodDonors.updatedAt))
    .limit(limit)
    .offset(offset)
  const [count] = await db
    .select({ total: sql<number>`cast(count(*) as int)` })
    .from(bloodDonors)
    .innerJoin(upazilas, eq(upazilas.id, bloodDonors.upazilaId))
    .where(where)
  return {
    items: rows,
    meta: buildPaginationMeta(count?.total ?? 0, page, limit),
  }
}

/** Gives one donor's number to a signed-in person and tells the donor. */
export async function openDonorContact(
  db: Database,
  viewerId: string,
  donorId: string,
) {
  return db.transaction(async (tx) => {
    // One viewer at a time, so parallel requests cannot pass the daily limit.
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtext(${`donor-contact:${viewerId}`}))`,
    )
    const [donor] = await tx
      .select({ phone: bloodDonors.phone, userId: bloodDonors.userId })
      .from(bloodDonors)
      .where(
        and(eq(bloodDonors.id, donorId), eq(bloodDonors.isAvailable, true)),
      )
    if (!donor) throw ApiError.notFound("এই রক্তদাতা এখন তালিকায় নেই।")
    if (donor.userId === viewerId) return { phone: donor.phone }

    const today = await tx
      .select({ donorId: donorContactViews.donorId })
      .from(donorContactViews)
      .where(
        and(
          eq(donorContactViews.viewerUserId, viewerId),
          gte(donorContactViews.createdAt, sql`now() - interval '1 day'`),
        ),
      )
    if (today.some((view) => view.donorId === donorId))
      return { phone: donor.phone }
    if (today.length >= CONTACTS_PER_DAY)
      throw ApiError.tooManyRequests(
        "এক দিনে ১০ জনের বেশি রক্তদাতার নম্বর দেখা যায় না।",
      )

    await tx
      .insert(donorContactViews)
      .values({ donorId, viewerUserId: viewerId })
      .onConflictDoUpdate({
        target: [donorContactViews.donorId, donorContactViews.viewerUserId],
        set: { createdAt: new Date() },
      })
    await notifyUsers(tx, [donor.userId], {
      title: "রক্তের প্রয়োজনে একজন আপনার নম্বর দেখেছেন। ফোন আসতে পারে।",
      href: "/blood-donors",
    })
    return { phone: donor.phone }
  })
}

/** Tells donors whose blood the patient can receive and who may give now. */
export async function alertMatchingDonors(
  db: Pick<Database, "select" | "insert">,
  request: {
    authorId: string
    bloodGroup: BloodGroup
    place: string
    postId: string
    upazilaId: string | null
  },
) {
  const rows = await db
    .select({ userId: bloodDonors.userId })
    .from(bloodDonors)
    .where(
      and(
        inArray(bloodDonors.bloodGroup, [
          ...RED_CELL_DONORS[request.bloodGroup],
        ]),
        eq(bloodDonors.isAvailable, true),
        ne(bloodDonors.userId, request.authorId),
        sql`coalesce(${bloodDonors.lastDonatedOn} + ${DONATION_GAP_DAYS}::int <= ${todayDhaka}, true)`,
      ),
    )
    .orderBy(
      sql`${bloodDonors.upazilaId} = ${request.upazilaId}::uuid desc nulls last`,
      desc(bloodDonors.bloodGroup),
    )
    .limit(MAX_ALERTS)
  await notifyUsers(
    db,
    rows.map((row) => row.userId),
    {
      title: `${request.bloodGroup} রক্ত লাগবে: ${request.place}`,
      href: `/community/${request.postId}`,
    },
  )
}
