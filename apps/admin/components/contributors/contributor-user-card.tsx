"use client"

import { CheckCircle2, Eye, PauseCircle } from "lucide-react"
import { toBengaliNumber } from "@arogdisha/utils"

import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { AdminUserAvatar } from "@/components/shared/admin-photo"
import { ROLE_GUIDE } from "@/constants/role.constant"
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
  const contributions =
    user.contributionsCount === undefined
      ? "—"
      : toBengaliNumber(user.contributionsCount)

  return (
    <article className="flex flex-col justify-between gap-3.5 rounded-xl border border-border bg-card p-4 shadow-xs sm:p-5">
      <div className="space-y-1.5">
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <AdminUserAvatar name={user.name} image={user.image} />
            <div className="min-w-0">
              <h2 className="truncate text-base font-bold text-primary sm:text-lg">
                {user.name}
              </h2>
              <p className="truncate text-xs text-muted-foreground sm:text-sm">
                {user.email}
              </p>
            </div>
          </div>
          <div className="shrink-0">
            <AdminStatusBadge {...statusBadge(user.status)} />
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          মোট অবদান: <span className="font-semibold text-foreground">{contributions}</span> · ভূমিকা:{" "}
          <span className="font-semibold text-primary">
            {ROLE_GUIDE[user.role].label}
          </span>
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-t border-border pt-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="min-h-9 flex-1 gap-1.5 rounded-xl text-primary sm:flex-none"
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
            className="min-h-9 flex-1 gap-1.5 rounded-xl text-action sm:flex-none"
            onClick={() => onStatusAction(user, "ACTIVE")}
          >
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            <span>সক্রিয় করুন</span>
          </Button>
        ) : null}

        {user.status !== "SUSPENDED" ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-9 flex-1 gap-1.5 rounded-xl text-status-pending sm:flex-none"
            onClick={() => onStatusAction(user, "SUSPENDED")}
          >
            <PauseCircle className="size-3.5" aria-hidden="true" />
            <span>স্থগিত করুন</span>
          </Button>
        ) : null}
      </div>
    </article>
  )
}
