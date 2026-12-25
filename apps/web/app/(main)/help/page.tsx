import { HelpCenterClient } from "@/components/help/help-center-client"
import { HelpFaqSection } from "@/components/help/help-faq-section"
import { HELP_TOPIC_ITEMS } from "@/constants/help.constant"

export const metadata = {
  title: "সহায়তা কেন্দ্র | আরোগদিশা",
  description:
    "হাসপাতাল গাইড, দালাল থেকে সাবধানতা, তথ্য সংশোধন, জরুরি যোগাযোগ ও সাধারণ প্রশ্নের উত্তর।",
} as const

export default function HelpPage() {
  return (
    <>
      <HelpCenterClient topics={HELP_TOPIC_ITEMS} />
      <HelpFaqSection />
    </>
  )
}
