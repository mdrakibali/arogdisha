import { notFound } from "next/navigation"

import { AdminTestPriceForm } from "@/components/shared/admin-test-price-form"

const TEST_PRICE_RECORDS = [
  {
    id: "tp-cbc",
    testName: "CBC (Complete Blood Count)",
    facilityName: "আলফা ডায়াগনস্টিক",
    areaKey: "sadar",
    priceBdt: "৪৫০",
    effectiveDate: "২০২৬-১১-১৫",
    sourceNote: "প্রতিষ্ঠানের প্রকাশিত মূল্য তালিকা (ডেমো)।",
  },
  {
    id: "tp-rbs",
    testName: "RBS (Random Blood Sugar)",
    facilityName: "নিউ দেশ ডায়াগনস্টিক",
    areaKey: "sadar",
    priceBdt: "১৫০",
    effectiveDate: "২০২৬-১১-২০",
    sourceNote: "রসিদ থেকে যাচাইকৃত (ডেমো)।",
  },
] as const

type AdminTestPriceEditPageProps = {
  readonly params: Promise<{ id: string }>
}

export default async function AdminTestPriceEditPage({
  params,
}: AdminTestPriceEditPageProps) {
  const { id } = await params
  const record = TEST_PRICE_RECORDS.find((item) => item.id === id)

  if (!record) {
    notFound()
  }

  return (
    <AdminTestPriceForm
      title={`সম্পাদনা: ${record.testName}`}
      description="প্রতিষ্ঠানভিত্তিক পরীক্ষার মূল্য, কার্যকর তারিখ ও উৎস হালনাগাদ করুন।"
      initialData={record}
    />
  )
}
