import { sql } from "drizzle-orm"

import { testPrices } from "../../db/schema"

export const publicTestPrice = sql<string | null>`CASE
  WHEN ${testPrices.lastVerifiedAt} IS NOT NULL AND ${testPrices.sourceId} IS NOT NULL
    AND ${testPrices.verificationStatus} IN ('VERIFIED', 'NEEDS_REVERIFICATION')
  THEN ${testPrices.priceBdt}
  END`
