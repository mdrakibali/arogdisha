import { AmbulanceDirectoryClient } from "@/components/ambulances/ambulance-directory-client"
import { AMBULANCE_PROFILES } from "@/mocks/ambulance.mock"

export const metadata = {
  title: "অ্যাম্বুলেন্স খুঁজুন | আরোগদিশা",
  description:
    "ঠাকুরগাঁও জেলার অ্যাম্বুলেন্স সেবার যোগাযোগ, এলাকা ও প্রকাশিত তথ্য দেখুন।",
} as const

export default function AmbulancesPage() {
  return <AmbulanceDirectoryClient items={AMBULANCE_PROFILES} />
}

