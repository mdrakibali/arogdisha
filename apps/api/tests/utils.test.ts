import { PaginationQuerySchema } from "@arogdisha/contracts"
import { describe, expect, it } from "vitest"

import {
  getBangladeshDateString,
  getBangladeshWeekday,
} from "../src/utils/date"
import { buildPaginationMeta, getPaginationParams } from "../src/utils/paginate"
import { pick } from "../src/utils/pick"
import {
  slugParamSchema,
  uuidParamSchema,
} from "../src/validators/common.validator"

describe("@arogdisha/api utils and common validators", () => {
  it("clamps pagination params and builds metadata", () => {
    const params = getPaginationParams({ page: -2, limit: 500 })
    expect(params).toEqual({ page: 1, limit: 100, offset: 0 })

    const meta = buildPaginationMeta(45, 2, 20)
    expect(meta).toEqual({
      page: 2,
      limit: 20,
      total: 45,
      totalPages: 3,
      hasMore: true,
    })
  })

  it("picks only allowed keys from an object", () => {
    expect(pick({ a: 1, b: 2, secret: "x" }, ["a", "b"])).toEqual({
      a: 1,
      b: 2,
    })
  })

  it("formats date and weekday in Asia/Dhaka timezone", () => {
    const sample = new Date("2026-12-18T18:30:00.000Z")
    // 18:30 UTC + 6h = 00:30 next day (2026-12-19, Saturday) in Asia/Dhaka
    expect(getBangladeshDateString(sample)).toBe("2026-12-19")
    expect(getBangladeshWeekday(sample)).toBe("SAT")
  })

  it("validates UUID, slug, and pagination query schemas", () => {
    expect(
      uuidParamSchema.safeParse({
        id: "550e8400-e29b-41d4-a716-446655440000",
      }).success,
    ).toBe(true)
    expect(uuidParamSchema.safeParse({ id: "bad-id" }).success).toBe(false)

    expect(
      slugParamSchema.safeParse({ slug: "thakurgaon-sadar" }).success,
    ).toBe(true)
    expect(slugParamSchema.safeParse({ slug: "Bad Slug!" }).success).toBe(false)

    expect(PaginationQuerySchema.parse({ page: "2", limit: "15" })).toEqual({
      page: 2,
      limit: 15,
    })
  })
})
