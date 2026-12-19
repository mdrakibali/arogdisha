import { sql, type SQLWrapper } from "drizzle-orm"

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
