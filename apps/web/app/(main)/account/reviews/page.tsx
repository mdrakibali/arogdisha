import { AccountReviewsClient } from "@/components/account/account-reviews-client"
import { AccountShell } from "@/components/account/account-shell"
import { DEMO_ACCOUNT_REVIEWS } from "@/mocks/account.mock"

export const metadata = {
  title: "আমার মতামত | আরোগদিশা",
  description: "জমা দেওয়া সেবার অভিজ্ঞতার অবস্থা দেখুন।",
} as const

export default function AccountReviewsPage() {
  return (
    <AccountShell
      activeId="reviews"
      breadcrumbLabel="আমার মতামত"
      title="আমার মতামত"
      description="জমা দেওয়া সেবার অভিজ্ঞতার অবস্থা দেখুন।"
    >
      <AccountReviewsClient items={DEMO_ACCOUNT_REVIEWS} />
    </AccountShell>
  )
}

