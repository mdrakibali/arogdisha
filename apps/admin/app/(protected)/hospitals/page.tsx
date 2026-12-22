import { AdminDirectoryTableClient } from "@/components/shared/admin-directory-table-client"
import type { AdminSearchParams } from "@/lib/admin-query"
import { listAdminFacilities } from "@/services/directory.service"

export default async function AdminHospitalsPage({
  searchParams,
}: {
  searchParams: AdminSearchParams
}) {
  const result = await listAdminFacilities(
    searchParams,
    "hospital",
    "/hospitals",
  )
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          হাসপাতাল ও ভিজিটর গাইড
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          সরকারি হাসপাতালের বিভাগ, নির্ধারিত ফি ও ধাপে ধাপে ভিজিটর গাইড পরিচালনা
          করুন।
        </p>
      </div>

      <AdminDirectoryTableClient
        title="হাসপাতালের তালিকা"
        description="বিভাগ, বহির্বিভাগ সময়সূচি, ফি ও নির্দেশনা হালনাগাদ করুন।"
        searchPlaceholder="হাসপাতালের নাম বা কোড খুঁজুন"
        nameColumnLabel="হাসপাতাল"
        areaColumnLabel="এলাকা"
        codeColumnLabel="রেজিস্ট্রি কোড"
        addLabel="হাসপাতাল যোগ করুন"
        addHref="/hospitals/new"
        records={result.data}
        meta={result.meta}
      />
    </div>
  )
}
