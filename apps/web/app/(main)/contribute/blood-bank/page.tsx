import { DirectoryContributeForm } from "@/components/contribute/directory-contribute-form"
import { AccountAccessNotice } from "@/components/account/account-access-notice"
import { requireProfile } from "@/services/account.service"
import { getUpazilas } from "@/services/directory-lookups.service"
import { ContributeFormShell } from "@/components/contribute/contribute-form-shell"

export const metadata = {
  title: "ব্লাড ব্যাংক যোগ করুন | আরোগদিশা",
  description:
    "রক্ত পরিসঞ্চালন কেন্দ্র বা ব্লাড ব্যাংকের তথ্য, পরীক্ষা ও প্রকাশিত সেবা ফি যোগ করুন।",
} as const

export default async function ContributeBloodBankPage() {
  const session = await requireProfile("/contribute/blood-bank")
  if (session.status !== "active")
    return <AccountAccessNotice status={session.status} />
  const upazilas = await getUpazilas()
  return (
    <ContributeFormShell
      breadcrumbLabel="ব্লাড ব্যাংক"
      title="ব্লাড ব্যাংক যোগ করুন"
      description="তথ্য যাচাই ও অনুমোদনের পর প্রকাশ হবে।"
    >
      <DirectoryContributeForm category="blood_bank" upazilas={upazilas} />
    </ContributeFormShell>
  )
}
