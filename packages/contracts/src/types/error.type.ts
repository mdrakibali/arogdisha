import type { z } from "zod"

import type { ApiErrorResponseSchema } from "../validators/error.validator"

export type ApiErrorResponse = z.infer<typeof ApiErrorResponseSchema>
