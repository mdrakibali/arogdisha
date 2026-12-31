import type { Metadata } from "next"

import { DonorConditions } from "@/components/blood-donation/donor-conditions"
import { DonorForm } from "@/components/blood-donation/donor-form"
import { LinkButton } from "@/components/shared/link-button"
import { PageBanner } from "@/components/shared/page-banner"
import { bloodGroupLabel } from "@/lib/community"
import { requireProfile } from "@/services/account.service"
import { requireMyDonorProfile } from "@/services/blood-donor.service"
import { getUpazilas } from "@/services/directory-lookups.service"
import { NOINDEX_ROBOTS } from "@/lib/seo"

export const metadata: Metadata = {
  title: "রক্তদাতা হোন | আরোগদিশা",
  description: "নাম, গ্রুপ ও এলাকা দিয়ে রক্তদাতার তালিকায় নাম লেখান।",
  robots: NOINDEX_ROBOTS,
}

export default async function JoinDonorsPage() {
  // The form opens only with the saved answers, so it never overwrites them.
  const [session, profile, upazilas] = await Promise.all([
    requireProfile("/blood-donation/join"),
    requireMyDonorProfile(),
    getUpazilas(),
  ])
  return (
    <>
      <PageBanner
        headingId="join-heading"
        title={
          profile
            ? `আপনি ${bloodGroupLabel(profile.bloodGroup)} রক্তদাতা`
            : "রক্তদাতা হোন"
        }
        description={
          profile
            ? "রক্ত দিলে তারিখটি বদলে দিন। অসুস্থ বা এলাকার বাইরে থাকলে তালিকা থেকে সাময়িক সরে থাকুন।"
            : "ফর্মটি পূরণ করুন। আপনার গ্রুপের রক্ত লাগলে নোটিফিকেশন পাবেন।"
        }
        illustration="banner-blood"
        compact
        breadcrumbs={[
          { label: "হোম", href: "/" },
          { label: "রক্তদান", href: "/blood-donation" },
          { label: profile ? "আমার তথ্য" : "রক্তদাতা হোন" },
        ]}
      >
        {profile ? (
          <LinkButton href="/blood-donation/card" variant="outline" size="lg">
            আমার কার্ড বানান
          </LinkButton>
        ) : null}
      </PageBanner>
      <div className="container grid items-start gap-8 py-6 sm:py-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12">
        <DonorForm
          profile={profile}
          name={session.status === "active" ? session.profile.name : ""}
          upazilas={upazilas}
        />
        <DonorConditions />
      </div>
    </>
  )
}
