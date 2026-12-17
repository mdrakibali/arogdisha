import { AccountContributionsClient } from "@/components/account/account-contributions-client"
import { AccountShell } from "@/components/account/account-shell"
import { DEMO_ACCOUNT_CONTRIBUTIONS } from "@/mocks/account.mock"

export const metadata = {
  title: "আমার যোগ করা তথ্য | আরোগদিশা",
  description: "নিজের জমা দেওয়া অনুরোধ ও পর্যালোচনার অবস্থা দেখুন।",
} as const

export default function AccountContributionsPage() {
  return (
    <AccountShell
      activeId="contributions"
      breadcrumbLabel="আমার তথ্য সংযোজন"
      title="আমার যোগ করা তথ্য"
      description="নিজের দেওয়া অনুরোধ ও পর্যালোচনার অবস্থা দেখুন।"
    >
      <AccountContributionsClient items={DEMO_ACCOUNT_CONTRIBUTIONS} />
    </AccountShell>
  )
}

