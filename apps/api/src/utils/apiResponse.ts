import { z } from "@hono/zod-openapi"
import type { Context } from "hono"
import type { ContentfulStatusCode } from "hono/utils/http-status"
import { StatusCodes } from "http-status-codes"

import type { PaginationMeta } from "./paginate"

export interface ApiResponseOptions<
  T,
  S extends ContentfulStatusCode = 200,
> {
  statusCode?: S
  message: string
  data: T
  meta?: PaginationMeta
}

export function sendResponse<T, S extends ContentfulStatusCode = 200>(
  c: Context,
  options: ApiResponseOptions<T, S>,
) {
  const statusCode = (options.statusCode ?? StatusCodes.OK) as S
  return c.json(
    {
      success: true as const,
      message: options.message,
      data: options.data,
      ...(options.meta !== undefined ? { meta: options.meta } : {}),
      timestamp: new Date().toISOString(),
    },
    statusCode,
  )
}

export function sendPaginatedResponse<T, S extends ContentfulStatusCode = 200>(
  c: Context,
  options: {
    statusCode?: S
    message: string
    data: T[]
    meta: PaginationMeta
  },
) {
  const statusCode = (options.statusCode ?? StatusCodes.OK) as S
  return c.json(
    {
      success: true as const,
      message: options.message,
      data: options.data,
      meta: options.meta,
      timestamp: new Date().toISOString(),
    },
    statusCode,
  )
}

export function createApiResponseSchema<T extends z.ZodTypeAny>(
  dataSchema: T,
  description = "সফলভাবে তথ্য পাওয়া গেছে",
) {
  return {
    description,
    content: {
      "application/json": {
        schema: z.object({
          success: z.literal(true),
          message: z.string(),
          data: dataSchema,
          timestamp: z.iso.datetime(),
        }),
      },
    },
  }
}

export function createPaginatedApiResponseSchema<T extends z.ZodTypeAny>(
  itemSchema: T,
  description = "তালিকা সফলভাবে পাওয়া গেছে",
) {
  return {
    description,
    content: {
      "application/json": {
        schema: z.object({
          success: z.literal(true),
          message: z.string(),
          data: z.array(itemSchema),
          meta: z.object({
            page: z.number().int().positive(),
            limit: z.number().int().positive(),
            total: z.number().int().nonnegative(),
            totalPages: z.number().int().positive(),
            hasMore: z.boolean(),
          }),
          timestamp: z.iso.datetime(),
        }),
      },
    },
  }
}

export function createErrorResponseSchema(
  description = "অনুরোধে ত্রুটি হয়েছে",
) {
  return {
    description,
    content: {
      "application/json": {
        schema: z.object({
          error: z.object({
            code: z.string(),
            message: z.string(),
            details: z.record(z.string(), z.string()).optional(),
          }),
        }),
      },
    },
  }
}

