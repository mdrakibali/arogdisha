import { z } from "zod"

const appLink = z.url({ protocol: /^https$/ }).max(400)
const challenge = z.string().regex(/^[A-Za-z0-9_-]{43}$/)

export const MobileAuthorizationSchema = z.strictObject({
  callbackURL: appLink,
  challenge,
  state: z.string().regex(/^[A-Za-z0-9_-]{22,128}$/),
})

export const MobileCodeExchangeSchema = z.strictObject({
  callbackURL: appLink,
  code: z.uuid(),
  verifier: z.string().regex(/^[A-Za-z0-9._~-]{43,128}$/),
})

export const MobileRefreshSchema = z.strictObject({
  refreshToken: z.uuid(),
})

export const MobileTokenSchema = z.strictObject({
  accessToken: z.string().min(1),
  refreshToken: z.uuid(),
  expiresIn: z.number().int().positive(),
  tokenType: z.literal("Bearer"),
})

export const MobileTokenResponseSchema = z.object({
  success: z.literal(true),
  message: z.string(),
  data: MobileTokenSchema,
  timestamp: z.iso.datetime(),
})
