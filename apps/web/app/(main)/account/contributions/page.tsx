import Form from "next/form"
import { AccountStatusTabs } from "@/components/account/account-status-tabs"
import { AccountContributionsList } from "@/components/account/account-contributions-client"
import {
  CONTRIBUTION_CATEGORY_LABELS,
  ContributeCategorySchema,
  ContributionStatusSchema,
} from "@arogdisha/contracts"

import { AccountAccessNotice } from "@/components/account/account-access-notice"
import { AccountShell } from "@/components/account/account-shell"
import { DirectoryFilterSelect } from "@/components/shared/directory-filter-form"
import { DirectoryPagination } from "@/components/shared/directory-pagination"
import { CONTRIBUTION_STATUS_LABELS } from "@/constants/account.constant"
import { parsePage, queryValue, type RouteQuery } from "@/lib/route-query"
import { requireProfile } from "@/services/account.service"
import { getMyContributions } from "@/services/contribution.service"
import { Button } from "@arogdisha/ui/components/ui/button"

export const metadata = {
  title: "আমার যোগ করা তথ্য | আরোগদিশা",
  description: "নিজের জমা দেওয়া অনুরোধ ও পর্যালোচনার অবস্থা দেখুন।",
}

export default async function AccountContributionsPage({
  searchParams,
}: {
  searchParams: Promise<RouteQuery>
}) {
  const pathname = "/account/contributions"
  const session = await requireProfile(pathname)
  if (session.status !== "active")
    return <AccountAccessNotice status={session.status} />
  const query = await searchParams
  const status = ContributionStatusSchema.safeParse(queryValue(query.status))
  const category = ContributeCategorySchema.safeParse(
    queryValue(query.category),
  )
  const result = await getMyContributions(
    parsePage(query.page),
    status.data,
    category.data,
  )

  return (
    <AccountShell
      activeId="contributions"
      breadcrumbLabel="আমার তথ্য সংযোজন"
      title="আমার যোগ করা তথ্য"
      description={metadata.description}
    >
      <div className="space-y-4">
        <AccountStatusTabs
          pathname={pathname}
          category={category.data}
          status={status.data}
          label="অবদানের অবস্থা ফিল্টার"
          options={Object.entries(CONTRIBUTION_STATUS_LABELS).map(
            ([value, label]) => ({ value, label }),
          )}
        />
        <Form action={pathname} className="flex flex-wrap items-end gap-3">
          {status.data ? (
            <input name="status" type="hidden" value={status.data} />
          ) : null}
          <div className="min-w-0 flex-1 sm:max-w-60">
            <DirectoryFilterSelect
              name="category"
              label="বিভাগ"
              value={category.data}
              options={[
                { value: "", label: "সব" },
                ...Object.entries(CONTRIBUTION_CATEGORY_LABELS).map(
                  ([value, label]) => ({ value, label }),
                ),
              ]}
            />
          </div>
          <Button type="submit" variant="outline" size="lg">
            ফিল্টার করুন
          </Button>
        </Form>
        <AccountContributionsList items={result.data} />
        <DirectoryPagination
          pathname={pathname}
          query={query}
          meta={result.meta}
        />
      </div>
    </AccountShell>
  )
}
