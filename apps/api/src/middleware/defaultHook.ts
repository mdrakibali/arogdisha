import type { Hook } from "@hono/zod-openapi"
import { StatusCodes } from "http-status-codes"

import type { AppContext } from "../types/env"

export const defaultHook: Hook<unknown, AppContext, string, unknown> = (
  result,
  c,
) => {
  if (result.success) {
    return
  }

  const details: Record<string, string> = {}
  for (const issue of result.error.issues) {
    const key = issue.path.join(".") || "body"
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

