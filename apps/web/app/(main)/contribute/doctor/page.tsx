import { getContributionFacilityOptions } from "@/services/contribution-lookups.service"
import { ContributeFormShell } from "@/components/contribute/contribute-form-shell"
import { DoctorContributeForm } from "@/components/contribute/doctor-contribute-form"
import { AccountAccessNotice } from "@/components/account/account-access-notice"
import { requireProfile } from "@/services/account.service"
import { getSpecialties } from "@/services/directory-lookups.service"

export const metadata = {
  title: "ডাক্তার ও চেম্বার যোগ করুন | আরোগদিশা",
  description:
    "নতুন ডাক্তার, BMDC রেজিস্ট্রেশন, বিশেষজ্ঞ বিভাগ এবং একাধিক চেম্বারের সময়সূচি যোগ করার অনুরোধ পাঠান।",
} as const

export default async function ContributeDoctorPage() {
  const session = await requireProfile("/contribute/doctor")
  if (session.status !== "active")
    return <AccountAccessNotice status={session.status} />
  const [specialties, facilities] = await Promise.all([
    getSpecialties(),
    getContributionFacilityOptions(),
  ])
  return (
    <ContributeFormShell
      breadcrumbLabel="ডাক্তার"
      title="ডাক্তার ও চেম্বার যোগ করুন"
      description="তথ্য যাচাই ও অনুমোদনের পর প্রকাশ হবে।"
    >
      <DoctorContributeForm specialties={specialties} facilities={facilities} />
    </ContributeFormShell>
  )
}
