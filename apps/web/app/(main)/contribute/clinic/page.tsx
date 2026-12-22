import { getContributionTestOptions } from "@/services/contribution-lookups.service"
import { ClinicContributeForm } from "@/components/contribute/clinic-contribute-form"
import { AccountAccessNotice } from "@/components/account/account-access-notice"
import { requireProfile } from "@/services/account.service"
import { getUpazilas } from "@/services/directory-lookups.service"
import { ContributeFormShell } from "@/components/contribute/contribute-form-shell"

export const metadata = {
  title: "ক্লিনিক / ডায়াগনস্টিক যোগ করুন | আরোগদিশা",
  description:
    "নতুন ক্লিনিক বা ডায়াগনস্টিক সেন্টারের তথ্য, সেবা, পরীক্ষা ও প্রকাশিত ফি যোগ করুন।",
} as const

export default async function ContributeClinicPage() {
  const session = await requireProfile("/contribute/clinic")
  if (session.status !== "active")
    return <AccountAccessNotice status={session.status} />
  const [upazilas, tests] = await Promise.all([
    getUpazilas(),
    getContributionTestOptions(),
  ])
  return (
    <ContributeFormShell
      breadcrumbLabel="ক্লিনিক ও ডায়াগনস্টিক"
      title="ক্লিনিক / ডায়াগনস্টিক যোগ করুন"
      description="তথ্য যাচাই ও অনুমোদনের পর প্রকাশ হবে।"
    >
      <ClinicContributeForm upazilas={upazilas} tests={tests} />
    </ContributeFormShell>
  )
}
