import { z } from "zod"

import type { Bindings } from "../types/env"

export const RuntimeEnvSchema = z.object({
  APP_ENV: z
    .enum(["development", "test", "staging", "production"])
    .default("development"),
  APP_NAME: z.string().trim().min(1).default("arogdisha-api"),
  API_VERSION: z.string().trim().min(1).default("v1"),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  CORS_ALLOWED_ORIGINS: z.string().default(""),
})

export type RuntimeConfig = z.infer<typeof RuntimeEnvSchema>

export function validateRuntimeConfig(env?: Bindings): RuntimeConfig {
  const parsed = RuntimeEnvSchema.safeParse({
    APP_ENV: env?.APP_ENV,
    APP_NAME: env?.APP_NAME,
    API_VERSION: env?.API_VERSION,
    LOG_LEVEL: env?.LOG_LEVEL,
    CORS_ALLOWED_ORIGINS: env?.CORS_ALLOWED_ORIGINS,
  })

  if (!parsed.success) {
    throw new Error(
      `[Config] Invalid runtime environment configuration: ${parsed.error.issues.map((i) => i.path.join(".")).join(", ")}`,
    )
  }

  return parsed.data
}
