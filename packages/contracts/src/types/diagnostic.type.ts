import type { z } from "zod"

import type { TestPriceComparisonRowSchema } from "../validators/diagnostic.validator"

export type TestPriceComparisonRow = z.infer<
  typeof TestPriceComparisonRowSchema
>

