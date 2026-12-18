"use client"

import { Ban, CheckCircle2, Eye, PauseCircle } from "lucide-react"

import { USER_STATUS_META } from "@/constants/contributors.constant"
import type { ContributorUserCardProps } from "@/types/admin.type"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"

export function ContributorUserCard({
  user,
  onViewDetails,
  onStatusAction,
}: ContributorUserCardProps) {
  const meta = USER_STATUS_META[user.accountStatus]

  return (
    <article className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5">
      <div className="space-y-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-primary">{user.name}</h2>
            <p className="text-xs text-muted-foreground sm:text-sm">
              {user.email} · {user.area}
            </p>
          </div>
          <Badge className={meta.className}>{meta.label}</Badge>
        </div>

        <p className="text-xs text-muted-foreground">
          মোট অবদান: {user.contributionsCount}টি · ধরন:{" "}
          <span className="font-semibold text-primary">
            {user.accountType === "admin" ? "অ্যাডমিন" : "ব্যবহারকারী"}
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

          {user.accountStatus !== "active" ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5 text-action"
              onClick={() => onStatusAction(user, "active")}
            >
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              <span>পুনরায় সক্রিয় করুন</span>
            </Button>
          ) : null}

          {user.accountStatus !== "suspended" ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5 text-status-pending"
              onClick={() => onStatusAction(user, "suspended")}
            >
              <PauseCircle className="size-3.5" aria-hidden="true" />
              <span>সাময়িক স্থগিত</span>
            </Button>
          ) : null}

          {user.accountStatus !== "blocked" ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5 text-destructive"
              onClick={() => onStatusAction(user, "blocked")}
            >
              <Ban className="size-3.5" aria-hidden="true" />
              <span>ব্লক করুন</span>
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  )
}
