import type { Metadata } from "next"

import { AssistantClient } from "@/components/assistant/assistant-client"
import { PageBanner } from "@/components/shared/page-banner"

export const metadata: Metadata = {
  title: "AI সার্চ: কী দরকার লিখুন | আরোগদিশা",
  description:
    "শরীরের সমস্যা, টেস্ট, রক্ত বা অ্যাম্বুলেন্স, যা দরকার নিজের ভাষায় লিখুন। ঠাকুরগাঁওয়ে কোথায় পাবেন জেনে নিন।",
}

export default function AssistantPage() {
  return (
    <>
      <PageBanner
        headingId="assistant-heading"
        title="AI সার্চ"
        description="শরীরের সমস্যা, টেস্ট, রক্ত বা অ্যাম্বুলেন্স, যা দরকার নিজের ভাষায় লিখুন।"
        breadcrumbs={[{ label: "হোম", href: "/" }, { label: "AI সার্চ" }]}
        illustration="banner-doctors"
        compact
      />
      <section aria-label="কী দরকার লিখুন" className="bg-muted/50 py-6 sm:py-10">
        <div className="container">
          <AssistantClient />
        </div>
      </section>
    </>
  )
}
