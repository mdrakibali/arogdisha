import type { z } from "zod"

import type { TestPriceSchema } from "../validators/price.validator"

export type TestPrice = z.infer<typeof TestPriceSchema>
