import type { Metadata } from "next"

import { AssistantClient } from "@/components/assistant/assistant-client"
import { PageBanner } from "@/components/shared/page-banner"

export const metadata: Metadata = {
  title: "কোন ডাক্তার দেখাব? | আরোগদিশা",
  description:
    "সমস্যাটি নিজের ভাষায় লিখুন। কোন বিভাগে যাবেন ও ঠাকুরগাঁওয়ে কোন ডাক্তার আছেন জেনে নিন।",
}

export default function AssistantPage() {
  return (
    <>
      <PageBanner
        headingId="assistant-heading"
        title="কোন ডাক্তার দেখাব?"
        description="সমস্যাটি নিজের ভাষায় লিখুন। কোন বিভাগে যাবেন, কী সঙ্গে নেবেন আর ঠাকুরগাঁওয়ে কে আছেন, বলে দেব।"
        breadcrumbs={[{ label: "হোম", href: "/" }, { label: "ডাক্তার বাছাই" }]}
        illustration="banner-doctors"
        compact
      />
      <section aria-label="সমস্যা লিখুন" className="bg-muted/50 py-6 sm:py-10">
        <div className="container">
          <AssistantClient />
        </div>
      </section>
    </>
  )
}
