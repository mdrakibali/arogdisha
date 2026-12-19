import { findOverlappingChamberSlotDay } from "@arogdisha/contracts"
import { and, eq, ne, sql } from "drizzle-orm"

import type { Database } from "../../../db"
import { doctorChambers } from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"

export function assertNoOverlappingSlots(
  slots: Parameters<typeof findOverlappingChamberSlotDay>[0],
) {
  const weekday = findOverlappingChamberSlotDay(slots)
  if (weekday)
    throw ApiError.badRequest(
      "একই দিনের চেম্বার সময়সূচি একে অপরের সাথে মিলে যাচ্ছে।",
      { slots: weekday },
    )
}

/**
 * Keeps at most one primary chamber per doctor. The caller must already hold
 * the doctor row lock so concurrent writers are serialized.
 */
export async function demoteOtherPrimaryChambers(
  tx: Pick<Database, "update">,
  doctorId: string,
  keepChamberId: string,
) {
  await tx
    .update(doctorChambers)
    .set({
      isPrimary: false,
      version: sql`${doctorChambers.version} + 1`,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(doctorChambers.doctorId, doctorId),
        eq(doctorChambers.isPrimary, true),
        ne(doctorChambers.id, keepChamberId),
      ),
    )
}
