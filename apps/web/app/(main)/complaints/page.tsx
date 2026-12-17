import { ComplaintFeedClient } from "@/components/complaints/complaint-feed-client"
import { PUBLIC_COMPLAINT_ITEMS } from "@/mocks/complaint.mock"

export const metadata = {
  title: "মানুষের অভিযোগ | আরোগদিশা",
  description:
    "ঠাকুরগাঁওয়ের হাসপাতাল, ক্লিনিক, ডায়াগনস্টিক, ব্লাড ব্যাংক, ফার্মেসি ও অ্যাম্বুলেন্স নিয়ে প্রকাশিত অভিযোগ।",
} as const

export default function ComplaintsPage() {
  return <ComplaintFeedClient items={PUBLIC_COMPLAINT_ITEMS} />
}

