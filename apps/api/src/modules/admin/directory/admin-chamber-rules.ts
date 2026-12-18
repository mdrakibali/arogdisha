import { and, eq, ne, sql } from "drizzle-orm"

import type { Database } from "../../../db"
import { doctorChambers } from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"

interface SlotLike {
  weekday: string
  startTimeDhaka: string
  endTimeDhaka: string
  isActive?: boolean
}

const normalizeTime = (value: string) => value.padEnd(8, ":00")

/**
 * Rejects (400) active slots that overlap on the same weekday.
 * Back-to-back slots (end === next start) are allowed.
 */
export function assertNoOverlappingSlots(slots: readonly SlotLike[]) {
  const byDay = new Map<string, { start: string; end: string }[]>()
  for (const slot of slots) {
    if (slot.isActive === false) continue
    const start = normalizeTime(slot.startTimeDhaka)
    const end = normalizeTime(slot.endTimeDhaka)
    const existing = byDay.get(slot.weekday) ?? []
    if (existing.some((other) => start < other.end && other.start < end)) {
      throw ApiError.badRequest(
        "একই দিনের চেম্বার সময়সূচি একে অপরের সাথে মিলে যাচ্ছে।",
        {
          slots: slot.weekday,
        },
      )
    }
    existing.push({ start, end })
    byDay.set(slot.weekday, existing)
  }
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
