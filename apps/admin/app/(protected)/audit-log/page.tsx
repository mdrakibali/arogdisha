import { AuditLogTable } from "@/components/shared/audit-log-table"
import type { AdminSearchParams } from "@/lib/admin-query"
import { getAuditEvents } from "@/services/governance.service"

export default async function AdminAuditLogPage({
  searchParams,
}: {
  searchParams: AdminSearchParams
}) {
  const { data, meta } = await getAuditEvents(searchParams)
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">অডিট লগ</h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          অনুমোদিত কর্মীদের দ্বারা রেকর্ড পরিবর্তন ও মডারেশন সিদ্ধান্তের ইতিহাস দেখুন।
        </p>
      </div>
      <AuditLogTable data={data} meta={meta} />
    </div>
  )
}
