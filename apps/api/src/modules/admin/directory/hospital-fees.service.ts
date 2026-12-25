import type { AdminHospitalSectionsUpdateSchema } from "@arogdisha/contracts"
import { and, eq, inArray, sql } from "drizzle-orm"
import type { z } from "zod"

import type { Database } from "../../../db"
import { hospitalFees } from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"

type FeeRow = NonNullable<
  z.output<typeof AdminHospitalSectionsUpdateSchema>["fees"]
>[number]

const sameAmount = (left: string | null, right: string | null) =>
  left === null || right === null
    ? left === right
    : Number(left) === Number(right)

/**
 * Saves the fee list in place. Existing rows keep their id, so open corrections
 * still find them, and unchanged rows keep their verification.
 */
export async function saveHospitalFeeRows(
  tx: Pick<Database, "select" | "insert" | "update" | "delete">,
  facilityId: string,
  rows: FeeRow[],
) {
  const existing = await tx
    .select()
    .from(hospitalFees)
    .where(eq(hospitalFees.facilityId, facilityId))
    .for("update")
  const byId = new Map(existing.map((fee) => [fee.id, fee]))
  const kept = new Set(rows.flatMap((row) => (row.id ? [row.id] : [])))
  if ([...kept].some((id) => !byId.has(id)))
    throw ApiError.badRequest("এই হাসপাতালের ফি তালিকায় রেকর্ডটি নেই।")

  const removed = existing.filter((fee) => !kept.has(fee.id))
  if (removed.length)
    await tx.delete(hospitalFees).where(
      and(
        eq(hospitalFees.facilityId, facilityId),
        inArray(
          hospitalFees.id,
          removed.map((fee) => fee.id),
        ),
      ),
    )

  for (const { id, ...values } of rows) {
    const current = id ? byId.get(id) : undefined
    if (!current) {
      await tx.insert(hospitalFees).values({ ...values, facilityId })
      continue
    }
    const unchanged =
      current.serviceName === values.serviceName &&
      current.counterLocation === values.counterLocation &&
      current.sourceId === values.sourceId &&
      sameAmount(current.feeBdt, values.feeBdt)
    if (unchanged) continue
    await tx
      .update(hospitalFees)
      .set({
        ...values,
        verificationStatus: "NEEDS_REVERIFICATION",
        lastVerifiedAt: null,
        version: sql`${hospitalFees.version} + 1`,
      })
      .where(eq(hospitalFees.id, current.id))
  }
}
