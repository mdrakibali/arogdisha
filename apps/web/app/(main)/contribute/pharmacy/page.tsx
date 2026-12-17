import { ContributeFormShell } from "@/components/contribute/contribute-form-shell"
import { PharmacyContributeForm } from "@/components/contribute/pharmacy-contribute-form"
import { PHARMACY_HOW_IT_WORKS_STEPS } from "@/mocks/contribute.mock"

export const metadata = {
  title: "ফার্মেসির তথ্য যোগ করুন | আরোগদিশা",
  description:
    "ফার্মেসির ঠিকানা, DGDA লাইসেন্স ও সাপ্তাহিক খোলার সময় যোগ করার অনুরোধ পাঠান।",
} as const

export default function ContributePharmacyPage() {
  return (
    <ContributeFormShell
      breadcrumbLabel="ফার্মেসি"
      title="ফার্মেসির তথ্য যোগ করুন"
      description="তথ্য যাচাই ও অনুমোদনের পর প্রকাশ হবে।"
      steps={PHARMACY_HOW_IT_WORKS_STEPS}
    >
      <PharmacyContributeForm />
    </ContributeFormShell>
  )
}

