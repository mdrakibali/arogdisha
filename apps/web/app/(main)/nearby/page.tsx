import type { Metadata } from "next"

import { NearbyClient } from "@/components/nearby/nearby-client"
import { PageBanner } from "@/components/shared/page-banner"
import { publicPageMetadata } from "@/lib/seo"
import { getUpazilas } from "@/services/directory-lookups.service"
import { getAllFacilities } from "@/services/nearby.service"

export function generateMetadata(): Metadata {
  return publicPageMetadata({
    title: "কাছের হাসপাতাল, ক্লিনিক ও ফার্মেসি | আরোগদিশা",
    description:
      "আপনার লোকেশন থেকে ঠাকুরগাঁওয়ের কোন হাসপাতাল, ক্লিনিক, ব্লাড ব্যাংক ও ফার্মেসি কত দূরে দেখুন এবং পথ দেখে যান।",
    path: "/nearby",
  })
}

export default async function NearbyPage() {
  const [facilities, upazilas] = await Promise.all([
    getAllFacilities(),
    getUpazilas(),
  ])
  return (
    <>
      <PageBanner
        headingId="nearby-heading"
        title="কাছে কোথায় কী আছে"
        description="হাসপাতাল, ক্লিনিক, ব্লাড ব্যাংক ও ফার্মেসি আপনার কাছ থেকে কত দূরে, এক তালিকায় দেখুন।"
        breadcrumbs={[{ label: "হোম", href: "/" }, { label: "কাছের সেবা" }]}
        illustration="banner-nearby"
        compact
      />
      <NearbyClient facilities={facilities} upazilas={upazilas} />
    </>
  )
}
