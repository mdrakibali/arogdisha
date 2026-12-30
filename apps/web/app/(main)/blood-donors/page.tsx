import type { Metadata } from "next"
import Form from "next/form"
import { BloodGroupSchema } from "@arogdisha/contracts"

import { DonorCard } from "@/components/blood-donors/donor-card"
import { DonorJoinCard } from "@/components/blood-donors/donor-join-card"
import { DirectoryFilterSelect } from "@/components/shared/directory-filter-form"
import { DirectoryPagination } from "@/components/shared/directory-pagination"
import { EmptyState } from "@/components/shared/empty-state"
import { LinkButton } from "@/components/shared/link-button"
import { PageBanner } from "@/components/shared/page-banner"
import { BLOOD_GROUP_OPTIONS } from "@/lib/community"
import { directoryQuery, queryValue, type RouteQuery } from "@/lib/route-query"
import { getCurrentProfile } from "@/services/account.service"
import { getBloodDonors } from "@/services/blood-donor.service"
import { getUpazilas } from "@/services/directory-lookups.service"
import { Button } from "@arogdisha/ui/components/ui/button"

export const metadata: Metadata = {
  title: "রক্তদাতা খুঁজুন | আরোগদিশা",
  description:
    "ঠাকুরগাঁও জেলায় স্বেচ্ছায় রক্ত দেন এমন মানুষ খুঁজুন, অথবা নিজে রক্তদাতা হোন।",
}

export default async function BloodDonorsPage({
  searchParams,
}: {
  searchParams: Promise<RouteQuery>
}) {
  const query = await searchParams
  const { page, upazila } = directoryQuery(query)
  const bloodGroup = BloodGroupSchema.safeParse(queryValue(query.group)).data
  const [donors, upazilas, session] = await Promise.all([
    getBloodDonors({ page, limit: 20, upazila, bloodGroup }),
    getUpazilas(),
    getCurrentProfile().catch(() => null),
  ])
  return (
    <>
      <PageBanner
        headingId="donors-heading"
        title="রক্তদাতা খুঁজুন"
        description="ঠাকুরগাঁওয়ে যাঁরা স্বেচ্ছায় রক্ত দেন। রক্ত কেনাবেচা আইনত নিষিদ্ধ, কেউ টাকা চাইলে দেবেন না।"
        breadcrumbs={[{ label: "হোম", href: "/" }, { label: "রক্তদাতা" }]}
        illustration="banner-blood"
        compact
      >
        <div className="flex flex-wrap gap-2 pt-1">
          <LinkButton
            href="/community?kind=BLOOD&write=1"
            variant="action"
            size="lg"
          >
            রক্ত চেয়ে পোস্ট করুন
          </LinkButton>
          <LinkButton href="/blood-banks" variant="outline" size="lg">
            ব্লাড ব্যাংক
          </LinkButton>
        </div>
      </PageBanner>

      <div className="container space-y-6 py-6 sm:py-10">
        <DonorJoinCard
          name={session?.status === "active" ? session.profile.name : ""}
          upazilas={upazilas}
        />

        <section aria-labelledby="donor-list-heading" className="space-y-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <h2
              id="donor-list-heading"
              className="text-2xl font-bold text-primary"
            >
              রক্তদাতার তালিকা
            </h2>
            <Form
              key={JSON.stringify(query)}
              action="/blood-donors"
              className="grid grid-cols-2 items-end gap-2.5 sm:flex"
            >
              <div className="min-w-0 sm:w-40">
                <DirectoryFilterSelect
                  name="group"
                  label="রক্তের গ্রুপ"
                  value={bloodGroup}
                  options={[
                    { value: "", label: "সব গ্রুপ" },
                    ...BLOOD_GROUP_OPTIONS,
                  ]}
                />
              </div>
              <div className="min-w-0 sm:w-48">
                <DirectoryFilterSelect
                  name="upazila"
                  label="উপজেলা"
                  value={upazila}
                  options={[
                    { value: "", label: "সব উপজেলা" },
                    ...upazilas.map((item) => ({
                      value: item.slug,
                      label: item.name,
                    })),
                  ]}
                />
              </div>
              <Button
                type="submit"
                variant="action"
                size="lg"
                className="col-span-2 px-6"
              >
                খুঁজুন
              </Button>
            </Form>
          </div>

          {donors.data.length ? (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {donors.data.map((donor) => (
                <DonorCard key={donor.id} donor={donor} />
              ))}
            </ul>
          ) : (
            <EmptyState
              title="এই তালিকায় এখনো কেউ নেই"
              description="রক্ত চেয়ে পোস্ট করলে মেলে এমন রক্তদাতারা নোটিফিকেশন পাবেন। জরুরি হলে ব্লাড ব্যাংকে ফোন করুন।"
            >
              <LinkButton
                href="/community?kind=BLOOD&write=1"
                variant="action"
                size="lg"
              >
                রক্ত চেয়ে পোস্ট করুন
              </LinkButton>
            </EmptyState>
          )}
          <DirectoryPagination
            pathname="/blood-donors"
            query={query}
            meta={donors.meta}
          />
        </section>
      </div>
    </>
  )
}
