import { DoctorDirectoryClient } from "@/components/doctors/doctor-directory-client"
import { DoctorSourceSection } from "@/components/doctors/doctor-source-section"
import { DOCTOR_DIRECTORY_ITEMS } from "@/mocks/doctor.mock"

export const metadata = {
  title: "ডাক্তার খুঁজুন | আরোগদিশা",
  description:
    "ঠাকুরগাঁও জেলার বিশেষজ্ঞ ডাক্তারদের চেম্বার, যোগ্যতা ও প্রকাশিত সময়সূচি অনুযায়ী খুঁজুন।",
} as const

export default function DoctorsPage() {
  return (
    <>
      <DoctorDirectoryClient doctors={DOCTOR_DIRECTORY_ITEMS} />
      <DoctorSourceSection />
    </>
  )
}

