import "server-only"

import {
  CommunityStatusSchema,
  ContributeCategorySchema,
} from "@arogdisha/contracts"
import { ContributionStatusSchema } from "@arogdisha/contracts/validators/contribution"
import {
  ReviewStatusSchema,
  ReviewTargetTypeSchema,
} from "@arogdisha/contracts/validators/community"
import { adminQuery, type AdminSearchParams } from "@/lib/admin-query"
import { UNATTENDED_FILTER } from "@/constants/moderation.constant"
import { getAdminData } from "@/services/session.service"

/** One more choice in the status menu: public without an admin's decision. */
const unattended = (status?: string | null) =>
  status === UNATTENDED_FILTER ? "yes" : undefined

export async function getReviews(searchParams: AdminSearchParams) {
  const { get, page, limit, q, upazila } = await adminQuery(searchParams)
  const status = ReviewStatusSchema.safeParse(get("status"))
  const target = ReviewTargetTypeSchema.safeParse(get("category"))
  return getAdminData(
    (api) =>
      api.getReviews(page, limit, status.data, {
        q,
        upazila,
        targetType: target.data,
        unattended: unattended(get("status")),
      }),
    "/reviews",
  )
}

export async function getSubmissions(searchParams: AdminSearchParams) {
  const { get, page, limit, q, upazila } = await adminQuery(searchParams)
  const status = ContributionStatusSchema.safeParse(get("status"))
  const category = ContributeCategorySchema.safeParse(get("category"))
  return getAdminData(
    (api) =>
      api.getContributions(page, limit, status.data, {
        q,
        upazila,
        category: category.data,
        unattended: unattended(get("status")),
      }),
    "/submissions",
  )
}

export async function getCommunityItems(searchParams: AdminSearchParams) {
  const { get, page, limit } = await adminQuery(searchParams)
  const rawStatus = get("status")
  const onlyReported = rawStatus === "REPORTED" ? "yes" : undefined
  const status = onlyReported
    ? undefined
    : CommunityStatusSchema.safeParse(rawStatus).data
  return getAdminData(
    (api) => api.getCommunityItems(page, limit, status, onlyReported),
    "/community",
  )
}
