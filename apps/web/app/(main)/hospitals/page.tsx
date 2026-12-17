import { HospitalContactSection } from "@/components/hospitals/hospital-contact-section"
import { HospitalExperiencesSection } from "@/components/hospitals/hospital-experiences-section"
import { HospitalFeedbackSection } from "@/components/hospitals/hospital-feedback-section"
import { HospitalFeesSection } from "@/components/hospitals/hospital-fees-section"
import { HospitalIdentitySection } from "@/components/hospitals/hospital-identity-section"
import { HospitalOverviewSection } from "@/components/hospitals/hospital-overview-section"
import { HospitalSectionNav } from "@/components/hospitals/hospital-section-nav"
import { HospitalVisitorGuideSection } from "@/components/hospitals/hospital-visitor-guide-section"
import { THAKURGAON_HOSPITAL_PROFILE } from "@/mocks/hospital.mock"

export const metadata = {
  title: "ঠাকুরগাঁও ২৫০ শয্যাবিশিষ্ট জেনারেল হাসপাতাল | আরোগদিশা",
  description:
    "ঠাকুরগাঁও ২৫০ শয্যাবিশিষ্ট জেনারেল হাসপাতালের সরকারি রেজিস্ট্রি তথ্য, টিকিট ও ফি, ভিজিটর গাইড, অবস্থান ও যোগাযোগ।",
} as const

export default function HospitalsPage() {
  const hospital = THAKURGAON_HOSPITAL_PROFILE

  return (
    <>
      <HospitalIdentitySection hospital={hospital} />
      <HospitalSectionNav items={hospital.sectionNavItems} />
      <HospitalOverviewSection hospital={hospital} />
      <HospitalFeesSection hospital={hospital} />
      <HospitalVisitorGuideSection hospital={hospital} />
      <HospitalContactSection hospital={hospital} />
      <HospitalFeedbackSection hospital={hospital} />
      <HospitalExperiencesSection hospital={hospital} />
    </>
  )
}
