import type { Metadata } from "next"

import { SavedPlacesClient } from "@/components/saved/saved-places-client"
import { PageBanner } from "@/components/shared/page-banner"
import { NOINDEX_ROBOTS } from "@/lib/seo"

export const metadata: Metadata = {
  title: "আমার সেভ করা তালিকা | আরোগদিশা",
  description: "আপনার সেভ করা ডাক্তার, হাসপাতাল, ক্লিনিক ও ফার্মেসি।",
  robots: NOINDEX_ROBOTS,
}

export default function SavedPage() {
  return (
    <>
      <PageBanner
        headingId="saved-heading"
        title="আমার সেভ করা তালিকা"
        description="বারবার লাগে এমন ডাক্তার, ক্লিনিক ও ফার্মেসি এখানে থাকে। তালিকাটি আপনার অ্যাকাউন্টে থাকে, যেকোনো ফোন থেকে দেখা যায়।"
        breadcrumbs={[{ label: "হোম", href: "/" }, { label: "সেভ করা তালিকা" }]}
        illustration="banner-directory"
        compact
      />
      <SavedPlacesClient />
    </>
  )
}
