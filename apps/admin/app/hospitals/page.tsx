import { AdminDirectoryTableClient } from "@/components/shared/admin-directory-table-client"
import type { AdminDirectoryRow } from "@/types/admin.type"

const ADMIN_HOSPITAL_ROWS: readonly AdminDirectoryRow[] = [
  {
    id: "hosp-thakurgaon-250",
    name: "২৫০ শয্যা বিশিষ্ট জেনারেল হাসপাতাল, ঠাকুরগাঁও",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    codeOrMeta: "DGHS-THK-250",
    status: "registry-matched",
    statusLabel: "রেজিস্ট্রি মিলিত",
    editHref: "/hospitals/hosp-thakurgaon-250",
  },
]

export default function AdminHospitalsPage() {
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
        rows={ADMIN_HOSPITAL_ROWS}
      />
    </div>
  )
}
