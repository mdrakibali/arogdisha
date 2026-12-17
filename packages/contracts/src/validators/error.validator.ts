import { z } from "zod"

export const ApiErrorResponseSchema = z
  .object({
    error: z
      .object({
        code: z.string().min(1),
        messageBn: z.string().min(1),
        messageEn: z.string().min(1),
        details: z.record(z.string(), z.string()).optional(),
      })
      .strict(),
  })
  .strict()
