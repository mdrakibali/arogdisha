import type { AdminRecordStatus } from "@/types/admin.type"
import { Badge } from "@arogdisha/ui/components/ui/badge"

const STATUS_CLASS: Record<AdminRecordStatus, string> = {
  "needs-verification": "bg-status-pending-bg text-status-pending",
  pending: "bg-status-pending-bg text-status-pending",
  "registry-matched": "bg-status-verified-bg text-status-verified",
  verified: "bg-status-verified-bg text-status-verified",
  approved: "bg-status-verified-bg text-status-verified",
  private: "bg-muted text-muted-foreground",
  rejected: "bg-destructive/10 text-destructive",
}

type AdminStatusBadgeProps = {
  readonly status: AdminRecordStatus
  readonly label: string
}

export function AdminStatusBadge({ status, label }: AdminStatusBadgeProps) {
  return <Badge className={STATUS_CLASS[status]}>{label}</Badge>
}

