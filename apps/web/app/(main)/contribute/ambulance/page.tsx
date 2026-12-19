import { DirectoryContributeForm } from "@/components/contribute/directory-contribute-form"
import { AccountAccessNotice } from "@/components/account/account-access-notice"
import { requireProfile } from "@/services/account.service"
import { getUpazilas } from "@/services/directory-lookups.service"
import { ContributeFormShell } from "@/components/contribute/contribute-form-shell"
import { PHARMACY_HOW_IT_WORKS_STEPS } from "@/constants/contribute.constant"

export const metadata = {
  title: "অ্যাম্বুলেন্স সেবার তথ্য যোগ করুন | আরোগদিশা",
  description:
    "অ্যাম্বুলেন্স সেবার এলাকা, যোগাযোগ, গাড়ির তথ্য ও প্রকাশিত ভাড়া যোগ করার অনুরোধ পাঠান।",
} as const

export default async function ContributeAmbulancePage() {
  const session = await requireProfile("/contribute/ambulance")
  if (session.status !== "active")
    return <AccountAccessNotice status={session.status} />
  const upazilas = await getUpazilas()
  return (
    <ContributeFormShell
      breadcrumbLabel="অ্যাম্বুলেন্স"
      title="অ্যাম্বুলেন্স সেবার তথ্য যোগ করুন"
      description="তথ্য যাচাই ও অনুমোদনের পর প্রকাশ হবে।"
      steps={PHARMACY_HOW_IT_WORKS_STEPS}
    >
      <DirectoryContributeForm category="ambulance" upazilas={upazilas} />
    </ContributeFormShell>
  )
}
