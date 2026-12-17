import { ContributeFormShell } from "@/components/contribute/contribute-form-shell"
import { DoctorContributeForm } from "@/components/contribute/doctor-contribute-form"

export const metadata = {
  title: "ডাক্তার ও চেম্বার যোগ করুন | আরোগদিশা",
  description:
    "নতুন ডাক্তার,BMDC নিবন্ধন, বিশেষজ্ঞ বিভাগ এবং একাধিক চেম্বারের সময়সূচি যোগ করার অনুরোধ পাঠান।",
} as const

export default function ContributeDoctorPage() {
  return (
    <ContributeFormShell
      breadcrumbLabel="ডাক্তার"
      title="ডাক্তার ও চেম্বার যোগ করুন"
      description="তথ্য যাচাই ও অনুমোদনের পর প্রকাশ হবে।"
    >
      <DoctorContributeForm />
    </ContributeFormShell>
  )
}

