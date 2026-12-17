import { BloodBankContributeForm } from "@/components/contribute/blood-bank-contribute-form"
import { ContributeFormShell } from "@/components/contribute/contribute-form-shell"

export const metadata = {
  title: "ব্লাড ব্যাংক যোগ করুন | আরোগদিশা",
  description:
    "রক্ত পরিসঞ্চালন কেন্দ্র বা ব্লাড ব্যাংকের তথ্য, পরীক্ষা ও প্রকাশিত সেবা ফি যোগ করুন।",
} as const

export default function ContributeBloodBankPage() {
  return (
    <ContributeFormShell
      breadcrumbLabel="ব্লাড ব্যাংক"
      title="ব্লাড ব্যাংক যোগ করুন"
      description="তথ্য যাচাই ও অনুমোদনের পর প্রকাশ হবে।"
    >
      <BloodBankContributeForm />
    </ContributeFormShell>
  )
}

