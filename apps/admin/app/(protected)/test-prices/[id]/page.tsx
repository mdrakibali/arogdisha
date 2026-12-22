import { AdminTestPriceForm } from "@/components/shared/admin-test-price-form"
import type { AdminSearchParams } from "@/lib/admin-query"
import { getPriceEditor } from "@/services/price.service"

export default async function AdminPricePage({
  searchParams,
  params,
}: {
  searchParams: AdminSearchParams
  params: Promise<{ id: string }>
}) {
  const editor = await getPriceEditor(searchParams, (await params).id)
  return (
    <AdminTestPriceForm
      {...editor}
      title={editor.price?.testName ?? "পরীক্ষার মূল্য এডিটর"}
      description="প্রতিষ্ঠানভিত্তিক পরীক্ষার প্রকাশিত মূল্য, কার্যকর তারিখ ও উৎস যোগ করুন।"
    />
  )
}
