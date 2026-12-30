import {
  DEFAULT_PAGE_SIZE,
  ThakurgaonUpazilaSlugSchema,
} from "@arogdisha/contracts"

export type RouteQuery = Readonly<Record<string, string | string[] | undefined>>

export function queryValue(value: RouteQuery[string]) {
  return typeof value === "string" ? value.trim() : undefined
}

export function parsePage(value: RouteQuery[string]) {
  const raw = queryValue(value)
  const page = Number(raw)
  return raw && /^\d+$/.test(raw) && Number.isSafeInteger(page) && page >= 1
    ? Math.min(page, 1000)
    : 1
}

export function directoryQuery(query: RouteQuery) {
  const upazila = ThakurgaonUpazilaSlugSchema.safeParse(
    queryValue(query.upazila),
  )
  return {
    page: parsePage(query.page),
    limit: DEFAULT_PAGE_SIZE,
    q: queryValue(query.q)?.slice(0, 120) || undefined,
    upazila: upazila.success ? upazila.data : undefined,
  }
}
