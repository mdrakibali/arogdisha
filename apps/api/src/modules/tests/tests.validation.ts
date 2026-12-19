import {
  TestListQuerySchema as testListQuerySchema,
  TestPricesQuerySchema as testPricesQuerySchema,
} from "@arogdisha/contracts"
import type { z } from "zod"

export { testListQuerySchema, testPricesQuerySchema }
export type TestListQuery = z.output<typeof testListQuerySchema>
export type TestPricesQuery = z.output<typeof testPricesQuerySchema>
