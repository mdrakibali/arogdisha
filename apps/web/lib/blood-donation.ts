import { BloodGroupSchema, type BloodGroup } from "@arogdisha/contracts"

import { directoryQuery, queryValue, type RouteQuery } from "@/lib/route-query"

export type DonationQuery = {
  readonly group: BloodGroup | undefined
  readonly upazila: string | undefined
  readonly ready: boolean
  readonly page: number
}

export function parseDonationQuery(query: RouteQuery): DonationQuery {
  const { page, upazila } = directoryQuery(query)
  // A "+" typed by hand in an address arrives as a space.
  const raw = queryValue(query.group)
  return {
    group: BloodGroupSchema.safeParse(
      raw && /^(A|B|AB|O)$/.test(raw) ? `${raw}+` : raw,
    ).data,
    upazila,
    ready: queryValue(query.ready) === "yes",
    page,
  }
}

/** The address of a list, without the choices that change nothing. */
export function donationHref({ group, upazila, ready, page }: DonationQuery) {
  const params = new URLSearchParams()
  if (group) params.set("group", group)
  if (upazila) params.set("upazila", upazila)
  if (ready) params.set("ready", "yes")
  if (page > 1) params.set("page", String(page))
  return params.size ? `/blood-donation?${params}` : "/blood-donation"
}

/** Today in Bangladesh as `YYYY-MM-DD`, the last day a donation can have. */
export const todayInDhaka = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" })
