import { z } from "zod"

import { parseAllowedOrigins } from "../middleware/cors.middleware"
import type { Bindings } from "../types/env"

export const RuntimeEnvSchema = z
  .object({
    APP_ENV: z
      .enum(["development", "test", "staging", "production"])
      .default("development"),
    APP_NAME: z.string().trim().min(1).default("arogdisha-api"),
    API_VERSION: z.string().trim().min(1).default("v1"),
    LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
    CORS_ALLOWED_ORIGINS: z.string().default(""),
  })
  .superRefine((env, ctx) => {
    const local = env.APP_ENV === "development" || env.APP_ENV === "test"
    const invalidOrigin = parseAllowedOrigins(env.CORS_ALLOWED_ORIGINS).some(
      (origin) => {
        const url = URL.parse(origin)
        return (
          !url ||
          url.origin !== origin ||
          (url.protocol !== "https:" && (!local || url.protocol !== "http:"))
        )
      },
    )
    if (invalidOrigin) {
      ctx.addIssue({
        code: "custom",
        path: ["CORS_ALLOWED_ORIGINS"],
        message:
          "Use explicit HTTP origins locally and HTTPS origins when deployed.",
      })
    }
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
