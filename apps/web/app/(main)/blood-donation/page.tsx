import type { Metadata } from "next"
import { toBengaliNumber } from "@arogdisha/utils"

import { DonorCard } from "@/components/blood-donation/donor-card"
import { DonorFilters } from "@/components/blood-donation/donor-filters"
import { DirectoryPagination } from "@/components/shared/directory-pagination"
import { EmptyState } from "@/components/shared/empty-state"
import { LinkButton } from "@/components/shared/link-button"
import { PageBanner } from "@/components/shared/page-banner"
import {
  DEFAULT_OG_IMAGE,
  publicPageMetadata,
} from "@/lib/seo"
import { parseDonationQuery } from "@/lib/blood-donation"
import type { RouteQuery } from "@/lib/route-query"
import { getBloodDonors } from "@/services/blood-donor.service"
import { getUpazilas } from "@/services/directory-lookups.service"

/** Four rows of three cards. */
const DONORS_PER_PAGE = 12

export function generateMetadata(): Metadata {
  return publicPageMetadata({
    title: "রক্তদান: রক্তদাতার তালিকা | আরোগদিশা",
    description:
      "ঠাকুরগাঁও জেলায় স্বেচ্ছায় রক্ত দেন এমন মানুষ খুঁজুন, ফোন করুন, অথবা নিজে রক্তদাতা হোন।",
    path: "/blood-donation",
    ogImage: DEFAULT_OG_IMAGE,
  })
}

export default async function BloodDonationPage({
  searchParams,
}: {
  searchParams: Promise<RouteQuery>
}) {
  const routeQuery = await searchParams
  const query = parseDonationQuery(routeQuery)
  const [donors, upazilas] = await Promise.all([
    getBloodDonors({
      page: query.page,
      limit: DONORS_PER_PAGE,
      upazila: query.upazila,
      bloodGroup: query.group,
      ready: query.ready ? "yes" : undefined,
    }),
    getUpazilas(),
  ])
  return (
    <>
      <PageBanner
        headingId="donation-heading"
        title="রক্তদান"
        description="ঠাকুরগাঁওয়ে যাঁরা স্বেচ্ছায় রক্ত দেন, তাঁদের তালিকা। গ্রুপ বেছে সরাসরি ফোন করুন। কেউ রক্তের জন্য টাকা চাইলে দেবেন না।"
        breadcrumbs={[{ label: "হোম", href: "/" }, { label: "রক্তদান" }]}
        illustration="banner-blood"
        compact
      >
        <div className="flex flex-wrap gap-2 pt-1">
          <LinkButton href="/blood-donation/join" variant="action" size="lg">
            রক্তদাতা হোন
          </LinkButton>
          <LinkButton
            href="/community?kind=BLOOD&write=1"
            variant="outline"
            size="lg"
          >
            রক্ত চেয়ে পোস্ট করুন
          </LinkButton>
          <LinkButton href="/blood-donation/card" variant="outline" size="lg">
            আমার কার্ড বানান
          </LinkButton>
        </div>
      </PageBanner>

      <section
        aria-labelledby="donor-list-heading"
        className="container space-y-5 py-6 sm:py-10"
      >
        <h2
          id="donor-list-heading"
          className="text-2xl font-bold text-primary sm:text-3xl"
        >
          রক্তদাতার তালিকা{" "}
          <span className="text-base font-medium text-muted-foreground">
            ({toBengaliNumber(donors.meta.total ?? donors.data.length)} জন)
          </span>
        </h2>
        <DonorFilters query={query} upazilas={upazilas} />
        {donors.data.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {donors.data.map((donor) => (
              <DonorCard key={donor.id} donor={donor} />
            ))}
          </ul>
        ) : (
          <EmptyState
            title="এই তালিকায় এখনো কেউ নেই"
            description="রক্ত চেয়ে পোস্ট করলে মেলে এমন রক্তদাতারা নোটিফিকেশন পাবেন। জরুরি হলে ব্লাড ব্যাংকে ফোন করুন।"
          >
            <LinkButton href="/blood-banks" variant="action" size="lg">
              ব্লাড ব্যাংক
            </LinkButton>
          </EmptyState>
        )}
        <DirectoryPagination
          pathname="/blood-donation"
          query={routeQuery}
          meta={donors.meta}
        />
      </section>
    </>
  )
}
