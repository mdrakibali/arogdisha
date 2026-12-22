import { sql, type SQLWrapper } from "drizzle-orm"

import { doctorChambers, testPrices } from "../db/schema"

export function publicVerifiedAmount(
  amount: SQLWrapper,
  sourceId: SQLWrapper,
  lastVerifiedAt: SQLWrapper,
  verificationStatus: SQLWrapper,
) {
  return sql<string | null>`CASE
    WHEN ${lastVerifiedAt} IS NOT NULL AND ${sourceId} IS NOT NULL
      AND ${verificationStatus} IN ('VERIFIED', 'NEEDS_REVERIFICATION')
    THEN ${amount}
    END`
}

export const publicChamberFee = publicVerifiedAmount(
  doctorChambers.visitFeeBdt,
  doctorChambers.sourceId,
  doctorChambers.lastVerifiedAt,
  doctorChambers.verificationStatus,
)

export const publicTestPrice = publicVerifiedAmount(
  testPrices.priceBdt,
  testPrices.sourceId,
  testPrices.lastVerifiedAt,
  testPrices.verificationStatus,
)
