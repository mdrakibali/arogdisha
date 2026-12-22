import { GuideIntroSection } from "@/components/hospital-guide/guide-intro-section"
import { GuidePreparationSection } from "@/components/hospital-guide/guide-preparation-section"
import { GuideQuickContactsSection } from "@/components/hospital-guide/guide-quick-contacts-section"
import { GuideStepsSection } from "@/components/hospital-guide/guide-steps-section"
import { HOSPITAL_GUIDE_CONTENT } from "@/constants/hospital-guide.constant"
import { HospitalUnavailable } from "@/components/hospitals/hospital-unavailable"
import { getHospitalIfPublished } from "@/services/hospital.service"

export const metadata = {
  title: "হাসপাতালে যাওয়ার গাইড | আরোগদিশা",
  description:
    "যাওয়ার আগে প্রস্তুতি, হাসপাতালে পৌঁছে করণীয় ও প্রয়োজনীয় যোগাযোগের সহজ নির্দেশনা।",
} as const

export default async function HospitalGuidePage() {
  const hospital = await getHospitalIfPublished()
  if (!hospital) return <HospitalUnavailable />
  const guide = HOSPITAL_GUIDE_CONTENT

  return (
    <>
      <GuideIntroSection title={guide.title} subtitle={guide.subtitle} />
      <GuidePreparationSection guide={guide} />
      <GuideStepsSection steps={hospital.visitorSteps} />
      <GuideQuickContactsSection guide={guide} />
    </>
  )
}
