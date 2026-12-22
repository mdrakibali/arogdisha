import { AdminDirectoryTableClient } from "@/components/shared/admin-directory-table-client"
import type { AdminSearchParams } from "@/lib/admin-query"
import { listAdminPrices } from "@/services/directory.service"

export default async function AdminTestPricesPage({
  searchParams,
}: {
  searchParams: AdminSearchParams
}) {
  const result = await listAdminPrices(searchParams)
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          পরীক্ষার মূল্য
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          প্রতিষ্ঠানভিত্তিক ডায়াগনস্টিক পরীক্ষার প্রকাশিত মূল্য ও উৎস যাচাই করুন।
        </p>
      </div>

      <AdminDirectoryTableClient
        title="প্রকাশিত পরীক্ষার মূল্য তালিকা"
        description="মূল্য না থাকা মানে বিনামূল্যে সেবা নয় — উৎস নিশ্চিত করে প্রকাশ করুন।"
        searchPlaceholder="পরীক্ষা বা প্রতিষ্ঠানের নাম খুঁজুন"
        nameColumnLabel="পরীক্ষা ও প্রতিষ্ঠান"
        areaColumnLabel="এলাকা"
        codeColumnLabel="প্রকাশিত মূল্য"
        addLabel="মূল্য যোগ করুন"
        addHref="/test-prices/new"
        records={result.data}
        meta={result.meta}
      />
    </div>
  )
}
