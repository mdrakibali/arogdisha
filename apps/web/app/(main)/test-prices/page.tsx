import { TestDirectoryClient } from "@/components/tests/test-directory-client"
import { MEDICAL_TEST_CATEGORIES } from "@/mocks/test.mock"

export const metadata = {
  title: "পরীক্ষার নাম খুঁজুন | আরোগদিশা",
  description:
    "প্রকাশিত মূল্য তুলনার জন্য ঠাকুরগাঁও জেলার মানসম্মত মেডিকেল পরীক্ষার তালিকা দেখুন।",
} as const

export default function TestsPage() {
  return <TestDirectoryClient categories={MEDICAL_TEST_CATEGORIES} />
}
