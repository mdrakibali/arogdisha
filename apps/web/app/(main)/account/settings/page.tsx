import { AccountSettingsClient } from "@/components/account/account-settings-client"
import { AccountShell } from "@/components/account/account-shell"

export const metadata = {
  title: "অ্যাকাউন্ট সেটিংস | আরোগদিশা",
  description: "অ্যাকাউন্ট, সেশন ও গোপনীয়তা নিয়ন্ত্রণ করুন।",
} as const

export default function AccountSettingsPage() {
  return (
    <AccountShell
      activeId="settings"
      breadcrumbLabel="অ্যাকাউন্ট সেটিংস"
      title="অ্যাকাউন্ট সেটিংস"
      description="অ্যাকাউন্ট, সেশন ও গোপনীয়তা নিয়ন্ত্রণ করুন।"
    >
      <AccountSettingsClient />
    </AccountShell>
  )
}

