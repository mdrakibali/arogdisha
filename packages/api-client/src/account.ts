import { MeUserDtoSchema, type UpdateMeInput } from "@arogdisha/contracts"
import { z } from "zod"

import { createApiClient, type ApiClientConfig } from "./client"

const ProfileResponseSchema = z.object({
  success: z.literal(true),
  message: z.string(),
  data: MeUserDtoSchema,
  timestamp: z.iso.datetime(),
})

export function createAccountClient(config: ApiClientConfig) {
  const { request } = createApiClient(config)
  return {
    getProfile: () => request("/api/v1/me", ProfileResponseSchema),
    updateProfile: (body: UpdateMeInput) =>
      request("/api/v1/me", ProfileResponseSchema, { method: "PATCH", body }),
  }
}
