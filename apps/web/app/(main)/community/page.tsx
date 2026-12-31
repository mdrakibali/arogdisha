import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { PostKindSchema } from "@arogdisha/contracts"

import { AccountAccessNotice } from "@/components/account/account-access-notice"
import { CommunityFeed } from "@/components/community/community-feed"
import { CommunityRail } from "@/components/community/community-rail"
import { CommunitySide } from "@/components/community/community-side"
import { PageBanner } from "@/components/shared/page-banner"
import { queryValue, type RouteQuery } from "@/lib/route-query"
import { publicPageMetadata } from "@/lib/seo"
import { getCurrentProfile } from "@/services/account.service"
import {
  getCommunityPosts,
  getOpenBloodNeeds,
} from "@/services/community.service"
import { getUpazilas } from "@/services/directory-lookups.service"

export function generateMetadata(): Metadata {
  return publicPageMetadata({
    title: "কমিউনিটি: প্রশ্ন, রক্তের খোঁজ ও খবর | আরোগদিশা",
    description:
      "ঠাকুরগাঁওয়ের মানুষ এখানে স্বাস্থ্যসেবা নিয়ে প্রশ্ন করেন, রক্ত খোঁজেন ও স্থানীয় খবর জানান।",
    path: "/community",
  })
}

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<RouteQuery>
}) {
  const query = await searchParams
  const mine = queryValue(query.view) === "mine"
  const kind = mine
    ? undefined
    : PostKindSchema.safeParse(queryValue(query.kind)).data
  if (mine) {
    const session = await getCurrentProfile()
    if (session.status === "signed-out")
      redirect(`/login?next=${encodeURIComponent("/community?view=mine")}`)
    if (session.status !== "active")
      return <AccountAccessNotice status={session.status} />
  }
  const [posts, bloodNeeds, upazilas] = await Promise.all([
    mine ? null : getCommunityPosts({ kind }),
    getOpenBloodNeeds(),
    getUpazilas(),
  ])
  const view = mine ? "mine" : (kind ?? "all")
  return (
    <>
      <PageBanner
        headingId="community-heading"
        title="কমিউনিটি"
        description="ডাক্তার বা হাসপাতাল নিয়ে প্রশ্ন করুন, রক্ত চেয়ে পোস্ট দিন, দরকারি খবর জানান।"
        breadcrumbs={[{ label: "হোম", href: "/" }, { label: "কমিউনিটি" }]}
        illustration="banner-community"
        compact
      />
      <div className="container grid gap-x-6 gap-y-3 py-4 sm:py-8 lg:grid-cols-[12rem_minmax(0,1fr)] xl:grid-cols-[12rem_minmax(0,1fr)_19rem] xl:gap-x-8">
        <CommunityRail view={view} />
        <section aria-label="পোস্ট" className="min-w-0">
          <CommunityFeed
            key={view}
            query={{ kind, mine: mine ? "yes" : undefined }}
            initialPosts={posts?.data ?? null}
            initialHasMore={posts?.meta.hasMore ?? false}
            upazilas={upazilas}
            startWriting={queryValue(query.write) === "1"}
          />
        </section>
        <CommunitySide bloodNeeds={bloodNeeds} />
      </div>
    </>
  )
}
