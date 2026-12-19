import { HelpCenterClient } from "@/components/help/help-center-client"
import { HELP_TOPIC_ITEMS } from "@/constants/help.constant"

export const metadata = {
  title: "সহায়তা কেন্দ্র | আরোগদিশা",
  description:
    "হাসপাতাল গাইড, অভিযোগের নির্দেশনা, তথ্য সংশোধন ও জরুরি যোগাযোগের সহায়তা কেন্দ্র।",
} as const

export default function HelpPage() {
  return <HelpCenterClient topics={HELP_TOPIC_ITEMS} />
}
