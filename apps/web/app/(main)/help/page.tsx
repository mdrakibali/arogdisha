import type { Metadata } from "next"
import { HelpCenterClient } from "@/components/help/help-center-client"
import { HelpFaqSection } from "@/components/help/help-faq-section"
import { HELP_TOPIC_ITEMS } from "@/constants/help.constant"
import { publicPageMetadata } from "@/lib/seo"

export function generateMetadata(): Metadata {
  return publicPageMetadata({
    title: "হেল্প সেন্টার | আরোগদিশা",
    description:
      "হাসপাতাল গাইড, দালাল থেকে সাবধানতা, তথ্য সংশোধন, জরুরি যোগাযোগ ও সাধারণ প্রশ্নের উত্তর।",
    path: "/help",
  })
}

export default function HelpPage() {
  return (
    <>
      <HelpCenterClient topics={HELP_TOPIC_ITEMS} />
      <HelpFaqSection />
    </>
  )
}
