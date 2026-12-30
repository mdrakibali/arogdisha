import type { Metadata } from "next"
import { PostKindSchema } from "@arogdisha/contracts"

import { CommunityFeed } from "@/components/community/community-feed"
import { PageBanner } from "@/components/shared/page-banner"
import { queryValue, type RouteQuery } from "@/lib/route-query"
import { getCommunityPosts } from "@/services/community.service"
import { getUpazilas } from "@/services/directory-lookups.service"

export const metadata: Metadata = {
  title: "প্রশ্ন, রক্তের খোঁজ ও খবর | আরোগদিশা",
  description:
    "ঠাকুরগাঁওয়ের মানুষ এখানে স্বাস্থ্যসেবা নিয়ে প্রশ্ন করেন, রক্ত খোঁজেন ও স্থানীয় খবর জানান।",
}

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<RouteQuery>
}) {
  const query = await searchParams
  const kind = PostKindSchema.safeParse(queryValue(query.kind)).data
  const [posts, upazilas] = await Promise.all([
    getCommunityPosts({ kind }),
    getUpazilas(),
  ])
  return (
    <>
      <PageBanner
        headingId="community-heading"
        title="ঠাকুরগাঁওয়ের মানুষের পাশে মানুষ"
        description="কোথায় যাবেন জানতে চান, রক্ত খুঁজুন বা দরকারি খবর জানান। এলাকার মানুষ উত্তর দেবেন।"
        breadcrumbs={[{ label: "হোম", href: "/" }, { label: "কমিউনিটি" }]}
        illustration="banner-community"
        compact
      />
      <section aria-label="পোস্ট" className="bg-muted/50 py-6 sm:py-10">
        <div className="container">
          <CommunityFeed
            key={kind ?? "all"}
            kind={kind}
            initialPosts={posts.data}
            initialHasMore={posts.meta.hasMore}
            upazilas={upazilas}
            startWriting={queryValue(query.write) === "1"}
          />
        </div>
      </section>
    </>
  )
}
