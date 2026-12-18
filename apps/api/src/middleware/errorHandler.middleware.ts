import type { ErrorHandler } from "hono"
import type { ContentfulStatusCode } from "hono/utils/http-status"
import { StatusCodes } from "http-status-codes"
import { ZodError } from "zod"

import type { AppContext } from "../types/env"
import { ApiError } from "../utils/apiError"

export const errorHandler: ErrorHandler<AppContext> = (err, c) => {
  const requestId = c.get("requestId")

  if (err instanceof ApiError) {
    return c.json(
      {
        error: {
          code: err.code,
          message: err.message,
          ...(err.details ? { details: err.details } : {}),
        },
      },
      err.statusCode as ContentfulStatusCode,
    )
  }

  if (err instanceof ZodError) {
    const details: Record<string, string> = {}
    for (const issue of err.issues) {
      const key = issue.path.join(".") || "input"
      if (!details[key]) {
        details[key] = issue.message
      }
    }

    return c.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "প্রদত্ত তথ্যগুলো সঠিকভাবে পূরণ করুন।",
          details,
        },
      },
      StatusCodes.BAD_REQUEST,
    )
  }

  console.error("[arogdisha-api] Unhandled error", {
    requestId,
    message: err instanceof Error ? err.message : "Unknown error",
  })

  return c.json(
    {
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: "সার্ভারে একটি অপ্রত্যাশিত ত্রুটি হয়েছে।",
      },
    },
    StatusCodes.INTERNAL_SERVER_ERROR,
  )
}

