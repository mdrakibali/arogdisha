import { ContributeFormShell } from "@/components/contribute/contribute-form-shell"
import { DirectoryContributeForm } from "@/components/contribute/directory-contribute-form"
import { AccountAccessNotice } from "@/components/account/account-access-notice"
import { requireProfile } from "@/services/account.service"
import { getUpazilas } from "@/services/directory-lookups.service"
import { PHARMACY_HOW_IT_WORKS_STEPS } from "@/constants/contribute.constant"

export const metadata = {
  title: "ফার্মেসির তথ্য যোগ করুন | আরোগদিশা",
  description:
    "ফার্মেসির ঠিকানা, DGDA লাইসেন্স ও সাপ্তাহিক খোলার সময় যোগ করার অনুরোধ পাঠান।",
} as const

export default async function ContributePharmacyPage() {
  const session = await requireProfile("/contribute/pharmacy")
  if (session.status !== "active")
    return <AccountAccessNotice status={session.status} />
  const upazilas = await getUpazilas()
  return (
    <ContributeFormShell
      breadcrumbLabel="ফার্মেসি"
      title="ফার্মেসির তথ্য যোগ করুন"
      description="তথ্য যাচাই ও অনুমোদনের পর প্রকাশ হবে।"
      steps={PHARMACY_HOW_IT_WORKS_STEPS}
    >
      <DirectoryContributeForm category="pharmacy" upazilas={upazilas} />
    </ContributeFormShell>
  )
}
