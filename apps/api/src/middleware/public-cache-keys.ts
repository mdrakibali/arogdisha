import {
  DEFAULT_PAGE_SIZE,
  DirectoryListQuerySchema,
  DoctorListQuerySchema,
  PaginationQuerySchema,
  TestListQuerySchema,
} from "@arogdisha/contracts"
import { z } from "zod"

import { RatingSummaryQuerySchema } from "../modules/reviews/reviews.validation"

export const cachePrefix = "public-cache:v2:"
const maxCachedPage = 5
const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9-]+$/)
const uuidSchema = z.uuid()

export type CachePolicy = {
  group: string
  variant: string
  ttl: number
}

function readQuery(url: URL, allowed: ReadonlySet<string>) {
  const query: Record<string, string> = {}
  for (const [key, value] of url.searchParams) {
    if (!allowed.has(key) || key in query) return
    query[key] = value
  }
  return query
}

function boundedPage(page: number, limit: number) {
  return page <= maxCachedPage && limit === DEFAULT_PAGE_SIZE
}

/** The home page asks for the first page in its own sizes. */
const homeSizes = new Set([3, 12])

const isCachedList = (page: number, limit: number) =>
  boundedPage(page, limit) || (page === 1 && homeSizes.has(limit))

function encode(parts: Record<string, string | number | undefined>) {
  return Object.entries(parts)
    .filter(([, value]) => value !== undefined && value !== "")
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${key}=${value}`)
    .join("&")
}

function directoryPolicy(
  group: string,
  ttl: number,
  url: URL,
  schema: typeof DirectoryListQuerySchema | typeof DoctorListQuerySchema,
  allowed: ReadonlySet<string>,
): CachePolicy | undefined {
  const query = readQuery(url, allowed)
  if (!query || query.q) return
  const parsed = schema.safeParse(query)
  if (!parsed.success || !isCachedList(parsed.data.page, parsed.data.limit))
    return
  if ("day" in parsed.data && parsed.data.day) return
  if ("facilityId" in parsed.data && parsed.data.facilityId) return
  return {
    group,
    ttl,
    variant: encode({
      page: parsed.data.page,
      limit: parsed.data.limit,
      upazila: parsed.data.upazila,
      specialty:
        "specialty" in parsed.data && typeof parsed.data.specialty === "string"
          ? parsed.data.specialty
          : undefined,
      sort:
        "sort" in parsed.data && typeof parsed.data.sort === "string"
          ? parsed.data.sort
          : undefined,
      order:
        "order" in parsed.data && typeof parsed.data.order === "string"
          ? parsed.data.order
          : undefined,
    }),
  }
}

function slugPolicy(group: string, ttl: number, slug: string) {
  const parsed = slugSchema.safeParse(slug)
  if (!parsed.success) return
  return { group, ttl, variant: `slug=${parsed.data}` }
}

export function publicCachePolicy(url: URL): CachePolicy | undefined {
  const path = url.pathname
  if (path === "/api/v1/upazilas" && !url.search)
    return { group: "upazilas", variant: "all", ttl: 3600 }
  if (path === "/api/v1/specialties" && !url.search)
    return { group: "specialties", variant: "all", ttl: 600 }

  if (path === "/api/v1/tests") {
    const query = readQuery(
      url,
      new Set(["page", "limit", "category", "sort", "order", "upazila"]),
    )
    if (!query) return
    const parsed = TestListQuerySchema.safeParse(query)
    if (
      !parsed.success ||
      parsed.data.q ||
      !isCachedList(parsed.data.page, parsed.data.limit)
    )
      return
    return {
      group: "tests",
      ttl: 120,
      variant: encode({
        page: parsed.data.page,
        limit: parsed.data.limit,
        category: parsed.data.category,
        upazila: parsed.data.upazila,
        sort: parsed.data.sort,
        order: parsed.data.order,
      }),
    }
  }
  const testSlug = /^\/api\/v1\/tests\/([^/]+)$/.exec(path)?.[1]
  if (testSlug && !url.search) return slugPolicy("tests", 120, testSlug)

  if (path === "/api/v1/doctors")
    return directoryPolicy(
      "doctors",
      300,
      url,
      DoctorListQuerySchema,
      new Set([
        "page",
        "limit",
        "upazila",
        "specialty",
        "sort",
        "order",
        "day",
        "facilityId",
        "q",
      ]),
    )
  if (path === "/api/v1/hospital/doctors") {
    const query = readQuery(url, new Set(["page", "limit"]))
    if (!query) return
    const parsed = PaginationQuerySchema.safeParse(query)
    if (!parsed.success || !boundedPage(parsed.data.page, parsed.data.limit))
      return
    return {
      group: "doctors",
      ttl: 300,
      variant: encode({ hospital: 1, page: parsed.data.page }),
    }
  }

  const facilityLists = [
    ["/api/v1/clinics", "clinics"],
    ["/api/v1/pharmacies", "pharmacies"],
    ["/api/v1/blood-banks", "bloodBanks"],
  ] as const
  for (const [prefix, group] of facilityLists) {
    if (path === prefix)
      return directoryPolicy(
        group,
        group === "bloodBanks" ? 120 : 300,
        url,
        DirectoryListQuerySchema,
        new Set(["page", "limit", "upazila", "q"]),
      )
    const slug = new RegExp(`^${prefix}/([^/]+)$`).exec(path)?.[1]
    if (slug && !url.search) return slugPolicy(group, 120, slug)
  }

  const clinicDoctors = /^\/api\/v1\/clinics\/([^/]+)\/doctors$/.exec(path)?.[1]
  if (clinicDoctors && uuidSchema.safeParse(clinicDoctors).success) {
    const query = readQuery(url, new Set(["page", "limit"]))
    if (!query) return
    const parsed = PaginationQuerySchema.safeParse(query)
    if (!parsed.success || !boundedPage(parsed.data.page, parsed.data.limit))
      return
    return {
      group: "doctors",
      ttl: 300,
      variant: encode({ clinic: clinicDoctors, page: parsed.data.page }),
    }
  }
  const nestedServices =
    /^\/api\/v1\/(clinics|pharmacies|blood-banks)\/([^/]+)\/services$/.exec(
      path,
    )
  if (
    nestedServices &&
    uuidSchema.safeParse(nestedServices[2]).success &&
    !url.search
  )
    return {
      group:
        nestedServices[1] === "blood-banks"
          ? "bloodBanks"
          : nestedServices[1] === "pharmacies"
            ? "pharmacies"
            : "clinics",
      ttl: 300,
      variant: `services=${nestedServices[2]}`,
    }

  if (path === "/api/v1/hospital" && !url.search)
    return { group: "hospital", variant: "profile", ttl: 300 }
  if (path === "/api/v1/hospital/departments" && !url.search)
    return { group: "hospital", variant: "departments", ttl: 300 }
  if (path === "/api/v1/hospital/services" && !url.search)
    return { group: "hospital", variant: "services", ttl: 300 }

  if (path === "/api/v1/reviews/summary") {
    const query = readQuery(url, new Set(["targetType", "targetId"]))
    if (!query) return
    const parsed = RatingSummaryQuerySchema.safeParse(query)
    if (!parsed.success) return
    return {
      group: "ratings",
      ttl: 120,
      variant: encode(parsed.data),
    }
  }
}

export function cacheEntryKey(policy: CachePolicy, generation: string) {
  return `${cachePrefix}${policy.group}:${generation}:${policy.variant || "all"}`
}

export function cacheGenerationKey(group: string) {
  return `${cachePrefix}gen:${group}`
}
