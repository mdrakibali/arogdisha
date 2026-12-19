import { testPrices } from "../../db/schema"
import { publicVerifiedAmount } from "../../utils/public-verified-amount"

export const publicTestPrice = publicVerifiedAmount(
  testPrices.priceBdt,
  testPrices.sourceId,
  testPrices.lastVerifiedAt,
  testPrices.verificationStatus,
)
