import { AccountStatusTabs } from "@/components/account/account-status-tabs"
import { AccountReviewsClient } from "@/components/account/account-reviews-client"
import { AccountShell } from "@/components/account/account-shell"
import { ReviewStatusSchema } from "@arogdisha/contracts"
import { AccountAccessNotice } from "@/components/account/account-access-notice"
import { DirectoryPagination } from "@/components/shared/directory-pagination"
import { parsePage, queryValue, type RouteQuery } from "@/lib/route-query"
import { requireProfile } from "@/services/account.service"
import { getMyReviews } from "@/services/review.service"

export const metadata = {
  title: "আমার রিভিউ | আরোগদিশা",
  description: "জমা দেওয়া সেবার অভিজ্ঞতার অবস্থা দেখুন।",
} as const

export default async function AccountReviewsPage({
  searchParams,
}: {
  searchParams: Promise<RouteQuery>
}) {
  const pathname = "/account/reviews"
  const session = await requireProfile(pathname)
  if (session.status !== "active")
    return <AccountAccessNotice status={session.status} />
  const query = await searchParams
  const status = ReviewStatusSchema.safeParse(queryValue(query.status))
  const result = await getMyReviews(
    parsePage(query.page),
    status.success ? status.data : undefined,
  )
  return (
    <AccountShell
      activeId="reviews"
      breadcrumbLabel="আমার রিভিউ"
      title="আমার রিভিউ"
      description="জমা দেওয়া সেবার অভিজ্ঞতার অবস্থা দেখুন।"
    >
      <div className="mb-4">
        <AccountStatusTabs
          pathname={pathname}
          status={status.data}
          label="রিভিউ অবস্থা ফিল্টার"
          options={[
            { value: "PENDING", label: "যাচাই চলছে" },
            { value: "APPROVED", label: "অনুমোদিত" },
            { value: "REJECTED", label: "বাতিল" },
          ]}
        />
      </div>
      <AccountReviewsClient items={result.data} />
      <DirectoryPagination
        pathname={pathname}
        query={query}
        meta={result.meta}
      />
    </AccountShell>
  )
}
