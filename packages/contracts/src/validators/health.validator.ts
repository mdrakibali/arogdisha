import { z } from "zod"

export const HealthStatusSchema = z.enum(["ok", "degraded"])

export const HealthResponseSchema = z
  .object({
    success: z.literal(true),
    status: HealthStatusSchema,
    service: z.string().min(1),
    version: z.string().min(1),
    environment: z.string().min(1),
    requestId: z.string().min(1),
    timestamp: z.iso.datetime(),
  })
  .strict()

