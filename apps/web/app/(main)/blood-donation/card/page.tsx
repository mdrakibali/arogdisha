import type { Metadata } from "next"

import { DonorCardMaker } from "@/components/blood-donation/donor-card-maker"
import { PageBanner } from "@/components/shared/page-banner"
import { CARD_TEMPLATES } from "@/constants/donor-card.constant"
import type { RouteQuery } from "@/lib/route-query"
import { getCurrentProfile } from "@/services/account.service"
import { findMyDonorProfile } from "@/services/blood-donor.service"

export const metadata: Metadata = {
  title: "আমি রক্তদাতা: নিজের কার্ড বানান | আরোগদিশা",
  description:
    "রক্তের গ্রুপ, নাম ও ছবি দিয়ে রক্তদাতার কার্ড বানান, ডাউনলোড করুন, শেয়ার করুন।",
}

export default async function DonorCardPage({
  searchParams,
}: {
  searchParams: Promise<RouteQuery>
}) {
  const { design } = await searchParams
  const template =
    CARD_TEMPLATES.find(({ id }) => id === design) ?? CARD_TEMPLATES[0]
  const session = await getCurrentProfile()
  const profile =
    session.status === "active" ? await findMyDonorProfile() : null
  return (
    <>
      <PageBanner
        headingId="card-heading"
        title="রক্তদাতার কার্ড"
        description="ডিজাইন আর রং বেছে তথ্য দিন, কার্ড সাথে সাথে তৈরি হবে। ডাউনলোড করে Facebook বা WhatsApp-এ দিন। লগইন লাগে না।"
        illustration="banner-blood"
        compact
        breadcrumbs={[
          { label: "হোম", href: "/" },
          { label: "রক্তদান", href: "/blood-donation" },
          { label: "রক্তদাতার কার্ড" },
        ]}
      />
      <div className="container py-6 sm:py-10">
        <DonorCardMaker profile={profile} template={template.id} />
      </div>
    </>
  )
}
