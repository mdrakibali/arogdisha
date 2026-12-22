import { AdminDirectoryTableClient } from "@/components/shared/admin-directory-table-client"
import type { AdminSearchParams } from "@/lib/admin-query"
import { listAdminFacilities } from "@/services/directory.service"

export default async function AdminBloodBanksPage({
  searchParams,
}: {
  searchParams: AdminSearchParams
}) {
  const result = await listAdminFacilities(
    searchParams,
    "blood_bank",
    "/blood-banks",
  )
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          ব্লাড ব্যাংক
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          রক্ত পরিসঞ্চালন কেন্দ্রের পরিচয়, যোগাযোগ, ছবি ও যাচাই অবস্থা পরিচালনা করুন।
        </p>
      </div>

      <AdminDirectoryTableClient
        title="ব্লাড ব্যাংক রেকর্ড"
        description="প্রকাশিত কেন্দ্রসমূহ ও তাদের নিবন্ধন তথ্য।"
        notice="কোনো রক্তদাতা ম্যাচিং বা লাইভ মজুত ব্যবস্থাপনা নেই।"
        searchPlaceholder="কেন্দ্রের নাম বা রেজিস্ট্রি খুঁজুন"
        nameColumnLabel="কেন্দ্র"
        areaColumnLabel="এলাকা"
        codeColumnLabel="রেজিস্ট্রি কোড"
        addLabel="ব্লাড ব্যাংক যোগ করুন"
        addHref="/blood-banks/new"
        records={result.data}
        meta={result.meta}
      />
    </div>
  )
}
