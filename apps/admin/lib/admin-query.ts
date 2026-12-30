import {
  DEFAULT_PAGE_SIZE,
  ThakurgaonUpazilaSlugSchema,
} from "@arogdisha/contracts"

export type AdminSearchParams = Promise<
  Record<string, string | string[] | undefined>
>

export async function adminQuery(searchParams: AdminSearchParams) {
  const params = await searchParams
  const get = (key: string) => {
    const value = params[key]
    return typeof value === "string" ? value.trim() : ""
  }
  const positive = (value: string, fallback: number) => {
    const number = Number(value)
    return Number.isSafeInteger(number) && number > 0 ? number : fallback
  }
  const upazila = ThakurgaonUpazilaSlugSchema.safeParse(get("area"))
  return {
    get,
    page: positive(get("page"), 1),
    limit: Math.min(positive(get("limit"), DEFAULT_PAGE_SIZE), 50),
    q: get("q").slice(0, 120) || undefined,
    upazila: upazila.success ? upazila.data : undefined,
  }
}

export const verificationFilters = {
  pending: "PENDING",
  "needs-verification": "NEEDS_REVERIFICATION",
  verified: "VERIFIED",
  private: "REJECTED",
} as const

export function verificationFilter(key: string) {
  return Object.entries(verificationFilters).find(
    ([value]) => value === key,
  )?.[1]
}
