"use client"

import { CheckCircle2, PauseCircle } from "lucide-react"
import { toBengaliNumber } from "@arogdisha/utils"

import type { AccountStatus, AdminUserSummary } from "@arogdisha/contracts"
import { UserRoleForm } from "@/components/contributors/user-role-form"
import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { AdminUserAvatar } from "@/components/shared/admin-photo"
import { ROLE_GUIDE } from "@/constants/role.constant"
import { statusBadge } from "@/lib/admin-display"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@arogdisha/ui/components/ui/dialog"

export function UserDetailDrawer({
  user,
  open,
  onOpenChange,
  onStatusAction,
}: {
  user: AdminUserSummary | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onStatusAction: (user: AdminUserSummary, status: AccountStatus) => void
}) {
  if (!user) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader className="border-b border-border pb-3">
          <div className="flex items-center gap-3">
            <AdminUserAvatar
              name={user.name}
              image={user.image}
              className="size-12"
            />
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <AdminStatusBadge {...statusBadge(user.status)} />
                <Badge variant="secondary">{ROLE_GUIDE[user.role].label}</Badge>
              </div>
              <DialogTitle className="truncate text-xl font-bold text-primary">
                {user.name}
              </DialogTitle>
              <DialogDescription className="truncate">
                {user.email}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <dl className="grid gap-3 py-2 sm:grid-cols-2">
          <div className="rounded-lg border border-border bg-muted/40 p-3 sm:col-span-2">
            <dt className="text-xs text-muted-foreground">মোট অবদান</dt>
            <dd className="mt-0.5 text-sm font-semibold text-foreground">
              {user.contributionsCount === undefined
                ? "—"
                : toBengaliNumber(user.contributionsCount)}{" "}
              তথ্য / সংশোধন প্রস্তাব
            </dd>
          </div>
          <div className="rounded-lg border border-border bg-muted/40 p-3 sm:col-span-2">
            <dt className="text-xs text-muted-foreground">যা করতে পারেন</dt>
            <dd className="mt-0.5 text-sm text-foreground">
              {ROLE_GUIDE[user.role].can}
            </dd>
          </div>
        </dl>

        <UserRoleForm key={`${user.id}-${user.role}`} user={user} />
        <DialogFooter className="border-t border-border pt-3 sm:flex-wrap sm:justify-end">
          {user.status !== "ACTIVE" ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5 text-action"
              onClick={() => {
                onOpenChange(false)
                onStatusAction(user, "ACTIVE")
              }}
            >
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              <span>পুনরায় সক্রিয়</span>
            </Button>
          ) : null}
          {user.status !== "SUSPENDED" ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5 text-status-pending"
              onClick={() => {
                onOpenChange(false)
                onStatusAction(user, "SUSPENDED")
              }}
            >
              <PauseCircle className="size-3.5" aria-hidden="true" />
              <span>সাময়িক স্থগিত</span>
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
