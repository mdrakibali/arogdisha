import type { ErrorHandler } from "hono"
import type { ContentfulStatusCode } from "hono/utils/http-status"
import { StatusCodes } from "http-status-codes"
import { ZodError } from "zod"

import type { AppContext } from "../types/env"
import { ApiError } from "../utils/apiError"
import { logger } from "../utils/logger"

interface PgErrorShape {
  code?: string
}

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

  const pgErr = err as PgErrorShape
  if (pgErr.code === "23505") {
    return c.json(
      {
        error: {
          code: "CONFLICT",
          message: "এই তথ্যটি ইতিমধ্যে সংরক্ষিত আছে।",
        },
      },
      StatusCodes.CONFLICT,
    )
  }

  if (pgErr.code === "23503" || pgErr.code === "23514") {
    return c.json(
      {
        error: {
          code: "INVALID_REFERENCE",
          message: "প্রদত্ত তথ্য বা রেফারেন্স সঠিক নয়।",
        },
      },
      StatusCodes.BAD_REQUEST,
    )
  }

  logger.error("Unhandled error", {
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

