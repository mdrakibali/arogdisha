import { AmbulanceContributeForm } from "@/components/contribute/ambulance-contribute-form"
import { ContributeFormShell } from "@/components/contribute/contribute-form-shell"
import { PHARMACY_HOW_IT_WORKS_STEPS } from "@/mocks/contribute.mock"

export const metadata = {
  title: "অ্যাম্বুলেন্স সেবার তথ্য যোগ করুন | আরোগদিশা",
  description:
    "অ্যাম্বুলেন্স সেবার এলাকা, যোগাযোগ, গাড়ির তথ্য ও প্রকাশিত ভাড়া যোগ করার অনুরোধ পাঠান।",
} as const

export default function ContributeAmbulancePage() {
  return (
    <ContributeFormShell
      breadcrumbLabel="অ্যাম্বুলেন্স"
      title="অ্যাম্বুলেন্স সেবার তথ্য যোগ করুন"
      description="তথ্য যাচাই ও অনুমোদনের পর প্রকাশ হবে।"
      steps={PHARMACY_HOW_IT_WORKS_STEPS}
    >
      <AmbulanceContributeForm />
    </ContributeFormShell>
  )
}

