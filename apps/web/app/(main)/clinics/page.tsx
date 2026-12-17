import { ClinicDirectoryClient } from "@/components/clinics/clinic-directory-client"
import { CLINIC_DIRECTORY_ITEMS } from "@/mocks/clinic.mock"

export const metadata = {
  title: "ক্লিনিক ও ডায়াগনস্টিক খুঁজুন | আরোগদিশা",
  description:
    "ঠাকুরগাঁও জেলার ক্লিনিক ও ডায়াগনস্টিক সেন্টারের সেবা ও প্রকাশিত তথ্য দেখুন।",
} as const

export default function ClinicsPage() {
  return <ClinicDirectoryClient clinics={CLINIC_DIRECTORY_ITEMS} />
}
