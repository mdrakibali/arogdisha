import { AccountAccessNotice } from "@/components/account/account-access-notice"
import { getAccountSessions, requireProfile } from "@/services/account.service"
import { AccountSettingsClient } from "@/components/account/account-settings-client"
import { AccountShell } from "@/components/account/account-shell"

export const metadata = {
  title: "অ্যাকাউন্ট সেটিংস | আরোগদিশা",
  description: "অ্যাকাউন্ট, সেশন ও গোপনীয়তা নিয়ন্ত্রণ করুন।",
} as const

export default async function AccountSettingsPage() {
  const session = await requireProfile("/account/settings")
  if (session.status !== "active")
    return <AccountAccessNotice status={session.status} />
  const sessions = await getAccountSessions()
  return (
    <AccountShell
      activeId="settings"
      breadcrumbLabel="অ্যাকাউন্ট সেটিংস"
      title="অ্যাকাউন্ট সেটিংস"
      description="অ্যাকাউন্ট, সেশন ও গোপনীয়তা নিয়ন্ত্রণ করুন।"
    >
      <AccountSettingsClient sessions={sessions} />
    </AccountShell>
  )
}
