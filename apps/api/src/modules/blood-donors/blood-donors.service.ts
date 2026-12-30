import {
  RED_CELL_DONORS,
  type BloodDonorInput,
  type BloodDonorQuery,
  type BloodGroup,
  type MyBloodDonor,
} from "@arogdisha/contracts"
import { and, desc, eq, inArray, lt, ne, sql } from "drizzle-orm"

import type { Database } from "../../db"
import {
  bloodDonors,
  donorContactViews,
  upazilas,
  users,
} from "../../db/schema"
import { ApiError } from "../../utils/apiError"
import { buildPaginationMeta, getPaginationParams } from "../../utils/paginate"
import { assertSafeText } from "../../utils/safe-text"
import { findUpazilaId } from "../geography/geography.service"
import { notifyUsers } from "../notifications/notifications.service"
import { canGiveToday, isListed, selectDonors } from "./blood-donors.repository"

const MAX_ALERTS = 50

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
      showPhoto: bloodDonors.showPhoto,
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
  assertSafeText(input.displayName)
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
  const { items, total } = await selectDonors(db, query, { limit, offset })
  return { items, meta: buildPaginationMeta(total, page, limit) }
}

/**
 * Gives one donor's number to anyone who asks. A signed-in person is noted,
 * and the donor hears about each of them at most once a day.
 */
export async function openDonorContact(
  db: Database,
  viewerId: string | null,
  donorId: string,
) {
  const [donor] = await db
    .select({ phone: bloodDonors.phone, userId: bloodDonors.userId })
    .from(bloodDonors)
    .innerJoin(users, eq(users.id, bloodDonors.userId))
    .where(and(eq(bloodDonors.id, donorId), isListed))
  if (!donor) throw ApiError.notFound("এই রক্তদাতা এখন তালিকায় নেই।")
  if (viewerId && viewerId !== donor.userId)
    await db.transaction(async (tx) => {
      const noted = await tx
        .insert(donorContactViews)
        .values({ donorId, viewerUserId: viewerId })
        .onConflictDoUpdate({
          target: [donorContactViews.donorId, donorContactViews.viewerUserId],
          set: { createdAt: sql`now()` },
          setWhere: lt(
            donorContactViews.createdAt,
            sql`now() - interval '1 day'`,
          ),
        })
        .returning({ donorId: donorContactViews.donorId })
      if (noted.length)
        await notifyUsers(tx, [donor.userId], {
          title: "রক্তের প্রয়োজনে একজন আপনার নম্বর দেখেছেন। ফোন আসতে পারে।",
          href: "/blood-donation/join",
        })
    })
  return { phone: donor.phone }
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
    .innerJoin(users, eq(users.id, bloodDonors.userId))
    .where(
      and(
        inArray(bloodDonors.bloodGroup, [
          ...RED_CELL_DONORS[request.bloodGroup],
        ]),
        isListed,
        ne(bloodDonors.userId, request.authorId),
        canGiveToday,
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
