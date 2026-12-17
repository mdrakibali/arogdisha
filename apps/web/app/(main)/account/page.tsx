import { AccountProfileClient } from "@/components/account/account-profile-client"
import { AccountShell } from "@/components/account/account-shell"

export const metadata = {
  title: "আমার প্রোফাইল | আরোগদিশা",
  description: "Google অ্যাকাউন্টের তথ্য ও আপনার কার্যক্রম দেখুন।",
} as const

export default function AccountPage() {
  return (
    <AccountShell
      activeId="profile"
      breadcrumbLabel="আমার প্রোফাইল"
      title="আমার প্রোফাইল"
      description="Google অ্যাকাউন্টের তথ্য ও আপনার কার্যক্রম।"
    >
      <AccountProfileClient />
    </AccountShell>
  )
}

