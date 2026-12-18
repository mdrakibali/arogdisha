import { createMiddleware } from "hono/factory"
import { StatusCodes } from "http-status-codes"

import type { AppContext } from "../types/env"
import { ApiError } from "../utils/apiError"

export const verifyTurnstile = createMiddleware<AppContext>(async (c, next) => {
  const secretKey = c.env?.TURNSTILE_SECRET_KEY
  if (!secretKey) {
    await next()
    return
  }

  const token =
    c.req.header("cf-turnstile-response") ?? c.req.header("x-turnstile-token")

  if (!token) {
    throw ApiError.badRequest("অ্যান্টি-বট যাচাইকরণ টোকেন পাওয়া যায়নি।")
  }

  const formData = new FormData()
  formData.append("secret", secretKey)
  formData.append("response", token)

  const ip = c.req.header("cf-connecting-ip")
  if (ip) {
    formData.append("remoteip", ip)
  }

  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body: formData,
    },
  )

  const outcome = (await response.json()) as { success?: boolean }
  if (!outcome.success) {
    throw new ApiError({
      statusCode: StatusCodes.FORBIDDEN,
      code: "BOT_VERIFICATION_FAILED",
      message: "নিরাপত্তা যাচাই ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
    })
  }

  await next()
})

