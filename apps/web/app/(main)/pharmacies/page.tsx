import type { Metadata } from "next"

import { PharmacyDirectoryClient } from "@/components/pharmacies/pharmacy-directory-client"
import { PHARMACY_PROFILES } from "@/mocks/pharmacy.mock"

export const metadata: Metadata = {
  title: "ফার্মেসি খুঁজুন | আরোগদিশা",
  description:
    "ঠাকুরগাঁও জেলার কাছাকাছি ফার্মেসির ঠিকানা, লাইসেন্স ও প্রকাশিত খোলার সময়।",
}

export default function PharmaciesPage() {
  return <PharmacyDirectoryClient items={PHARMACY_PROFILES} />
}

