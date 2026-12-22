import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { formatAdminDate, statusBadge } from "@/lib/admin-display"
import type { AdminVerificationHistoryItemSchema } from "@arogdisha/contracts"
import type { z } from "zod"

export function AdminFacilityHistoryTab({
  entries = [],
}: {
  entries?: z.output<typeof AdminVerificationHistoryItemSchema>[]
}) {
  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-6">
      <h2 className="text-lg font-bold text-primary">যাচাই ও অডিট ইতিহাস</h2>
      <p className="text-sm text-muted-foreground">
        প্রতিটি অনুমোদিত পরিবর্তন স্বয়ংক্রিয়ভাবে অডিট লগে সংরক্ষিত হয়।
      </p>
      {entries.length === 0 && (
        <p className="text-sm text-muted-foreground">
          যাচাই ইতিহাস পাওয়া যায়নি।
        </p>
      )}
      <ul className="space-y-2 text-sm">
        {entries.map((entry) => (
          <li
            key={entry.id}
            className="space-y-1 rounded-lg border border-border bg-muted/40 p-3"
          >
            <AdminStatusBadge {...statusBadge(entry.verificationStatus)} />
            <p>{entry.reason}</p>
            <p className="text-muted-foreground">
              {formatAdminDate(entry.createdAt)}
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}
