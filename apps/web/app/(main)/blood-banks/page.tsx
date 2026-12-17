import { BloodBankDirectoryClient } from "@/components/blood-banks/blood-bank-directory-client"
import { BLOOD_BANK_DIRECTORY_ITEMS } from "@/mocks/blood-bank.mock"

export const metadata = {
  title: "ব্লাড ব্যাংক খুঁজুন | আরোগদিশা",
  description:
    "ঠাকুরগাঁও জেলার রক্ত পরিসঞ্চালন কেন্দ্র ও ব্লাড ব্যাংকের ঠিকানা ও প্রকাশিত তথ্য দেখুন।",
} as const

export default function BloodBanksPage() {
  return <BloodBankDirectoryClient items={BLOOD_BANK_DIRECTORY_ITEMS} />
}

