import type { Context } from "hono"
import { z } from "zod"

import type { AppContext } from "../types/env"
import { ApiError } from "../utils/apiError"

const siteverifyResponse = z.object({
  success: z.literal(true),
  hostname: z.string(),
  action: z.string(),
  challenge_ts: z.iso.datetime({ offset: true }),
})

export async function verifyTurnstile(c: Context<AppContext>, action: string) {
  const secret = c.env?.TURNSTILE_SECRET_KEY
  if (!secret) return
  const allowed = c.env.TURNSTILE_HOSTNAMES?.split(",").map((value) =>
    value.trim(),
  )
  if (!allowed?.some(Boolean)) throw ApiError.serviceUnavailable()

  const token = c.req.header("X-Turnstile-Token")
  if (!token || token.length > 2048 || /[,\s]/.test(token))
    throw ApiError.badRequest(
      "নিরাপত্তা যাচাই এখনো শেষ হয়নি। কয়েক সেকেন্ড পর আবার জমা দিন।",
    )

  let result: z.ZodSafeParseResult<z.infer<typeof siteverifyResponse>>
  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({ secret, response: token }),
        redirect: "manual",
        signal: AbortSignal.timeout(3000),
      },
    )
    if (!response.ok) throw ApiError.serviceUnavailable()
    result = siteverifyResponse.safeParse(await response.json())
  } catch {
    throw ApiError.serviceUnavailable()
  }

  if (
    result.success &&
    allowed.includes(result.data.hostname) &&
    result.data.action === action
  ) {
    const elapsed = Date.now() - Date.parse(result.data.challenge_ts)
    if (elapsed >= -15_000 && elapsed <= 300_000) return
  }
  throw new ApiError({
    statusCode: 403,
    code: "BOT_VERIFICATION_FAILED",
    message: "নিরাপত্তা যাচাই ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
  })
}
