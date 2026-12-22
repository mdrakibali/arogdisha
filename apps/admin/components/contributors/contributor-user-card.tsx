"use client"

import { Ban, CheckCircle2, Eye, PauseCircle } from "lucide-react"

import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { statusBadge } from "@/lib/admin-display"
import type { AccountStatus, AdminUserSummary } from "@arogdisha/contracts"
import { Button } from "@arogdisha/ui/components/ui/button"

export function ContributorUserCard({
  user,
  onViewDetails,
  onStatusAction,
}: {
  user: AdminUserSummary
  onViewDetails: (user: AdminUserSummary) => void
  onStatusAction: (user: AdminUserSummary, status: AccountStatus) => void
}) {

  return (
    <article className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5">
      <div className="space-y-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-primary">{user.name}</h2>
            <p className="text-xs text-muted-foreground sm:text-sm">
              {user.email}
            </p>
          </div>
          <AdminStatusBadge {...statusBadge(user.status)} />
        </div>

        <p className="text-xs text-muted-foreground">
          মোট অবদান: {user.contributionsCount ?? "—"} · ধরন:{" "}
          <span className="font-semibold text-primary">
            {user.role}
          </span>
        </p>
      </div>

      <div className="space-y-3 border-t border-border pt-3">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="gap-1.5 text-primary"
            onClick={() => onViewDetails(user)}
          >
            <Eye className="size-3.5" aria-hidden="true" />
            <span>বিস্তারিত</span>
          </Button>

          {user.status !== "ACTIVE" ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5 text-action"
              onClick={() => onStatusAction(user, "ACTIVE")}
            >
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              <span>পুনরায় সক্রিয় করুন</span>
            </Button>
          ) : null}

          {user.status !== "SUSPENDED" ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5 text-status-pending"
              onClick={() => onStatusAction(user, "SUSPENDED")}
            >
              <PauseCircle className="size-3.5" aria-hidden="true" />
              <span>সাময়িক স্থগিত</span>
            </Button>
          ) : null}

          {(
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5 text-destructive"
              disabled
              title="অ্যাকাউন্টের পৃথক ব্লক অবস্থা উপলব্ধ নয়"
            >
              <Ban className="size-3.5" aria-hidden="true" />
              <span>ব্লক করুন</span>
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}
