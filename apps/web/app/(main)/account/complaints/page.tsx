import { AccountComplaintsClient } from "@/components/account/account-complaints-client"
import { AccountShell } from "@/components/account/account-shell"
import { DEMO_ACCOUNT_COMPLAINTS } from "@/mocks/account.mock"

export const metadata = {
  title: "আমার অভিযোগ | আরোগদিশা",
  description: "নিজের ব্যক্তিগত জমা দেওয়া তথ্যের পর্যালোচনার অবস্থা।",
} as const

export default function AccountComplaintsPage() {
  return (
    <AccountShell
      activeId="complaints"
      breadcrumbLabel="আমার অভিযোগ"
      title="আমার অভিযোগ"
      description="নিজের ব্যক্তিগত জমা দেওয়া তথ্যের পর্যালোচনার অবস্থা।"
    >
      <AccountComplaintsClient items={DEMO_ACCOUNT_COMPLAINTS} />
    </AccountShell>
  )
}

