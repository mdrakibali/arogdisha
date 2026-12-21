import { AccountAccessNotice } from "@/components/account/account-access-notice"
import { requireProfile } from "@/services/account.service"
import { AccountProfileClient } from "@/components/account/account-profile-client"
import { AccountShell } from "@/components/account/account-shell"

export const metadata = {
  title: "আমার প্রোফাইল | আরোগদিশা",
  description: "Google অ্যাকাউন্টের তথ্য ও আপনার কার্যক্রম দেখুন।",
} as const

export default async function AccountPage() {
  const session = await requireProfile("/account")
  if (session.status !== "active")
    return <AccountAccessNotice status={session.status} />
  return (
    <AccountShell
      activeId="profile"
      breadcrumbLabel="আমার প্রোফাইল"
      title="আমার প্রোফাইল"
      description="Google অ্যাকাউন্টের তথ্য ও আপনার কার্যক্রম।"
    >
      <AccountProfileClient
        profile={{ name: session.profile.name, email: session.profile.email }}
      />
    </AccountShell>
  )
}
