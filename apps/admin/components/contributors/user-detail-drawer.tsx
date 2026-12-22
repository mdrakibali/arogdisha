"use client"

import { Ban, CheckCircle2, PauseCircle } from "lucide-react"

import type { AccountStatus, AdminUserSummary } from "@arogdisha/contracts"
import { UserRoleForm } from "@/components/contributors/user-role-form"
import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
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
          <div className="flex flex-wrap items-center gap-2">
            <AdminStatusBadge {...statusBadge(user.status)} />
            <Badge variant="secondary">{user.role}</Badge>
          </div>
          <DialogTitle className="text-xl font-bold text-primary">
            {user.name}
          </DialogTitle>
          <DialogDescription>{user.email}</DialogDescription>
        </DialogHeader>

        <dl className="grid gap-3 py-2 sm:grid-cols-2">
          <div className="rounded-lg border border-border bg-muted/40 p-3">
            <dt className="text-xs text-muted-foreground">এলাকা / উপজেলা</dt>
            <dd className="mt-0.5 text-sm font-semibold text-foreground">—</dd>
          </div>
          <div className="rounded-lg border border-border bg-muted/40 p-3">
            <dt className="text-xs text-muted-foreground">মোট অবদান</dt>
            <dd className="mt-0.5 text-sm font-semibold text-foreground">
              {user.contributionsCount ?? "—"} তথ্য / সংশোধন প্রস্তাব
            </dd>
          </div>
          <div className="rounded-lg border border-border bg-muted/40 p-3 sm:col-span-2">
            <dt className="text-xs text-muted-foreground">অ্যাকাউন্টের ধরন</dt>
            <dd className="mt-0.5 text-sm font-semibold text-foreground">
              {user.role}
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
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled
            title="অ্যাকাউন্টের পৃথক ব্লক অবস্থা উপলব্ধ নয়"
          >
            <Ban className="size-3.5" aria-hidden="true" /> ব্লক করুন
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
