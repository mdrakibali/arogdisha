"use client"

import { Ban, CheckCircle2, PauseCircle } from "lucide-react"

import type {
  ManagedUserAccountStatus,
  ManagedUserRecord,
} from "@/mocks/admin.mock"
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

type UserDetailDrawerProps = {
  readonly user: ManagedUserRecord | null
  readonly statusLabel: string
  readonly statusClassName: string
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
  readonly onStatusAction: (
    user: ManagedUserRecord,
    nextStatus: ManagedUserAccountStatus,
  ) => void
}

export function UserDetailDrawer({
  user,
  statusLabel,
  statusClassName,
  open,
  onOpenChange,
  onStatusAction,
}: UserDetailDrawerProps) {
  if (!user) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader className="border-b border-border pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={statusClassName}>{statusLabel}</Badge>
            <Badge variant="secondary">
              {user.accountType === "admin" ? "অ্যাডমিন" : "ব্যবহারকারী"}
            </Badge>
          </div>
          <DialogTitle className="text-xl font-bold text-primary">
            {user.name}
          </DialogTitle>
          <DialogDescription>{user.email}</DialogDescription>
        </DialogHeader>

        <dl className="grid gap-3 py-2 sm:grid-cols-2">
          <div className="rounded-lg border border-border bg-muted/40 p-3">
            <dt className="text-xs text-muted-foreground">এলাকা / উপজেলা</dt>
            <dd className="mt-0.5 text-sm font-semibold text-foreground">
              {user.area}
            </dd>
          </div>
          <div className="rounded-lg border border-border bg-muted/40 p-3">
            <dt className="text-xs text-muted-foreground">মোট অবদান</dt>
            <dd className="mt-0.5 text-sm font-semibold text-foreground">
              {user.contributionsCount}টি তথ্য / সংশোধন প্রস্তাব
            </dd>
          </div>
          <div className="rounded-lg border border-border bg-muted/40 p-3 sm:col-span-2">
            <dt className="text-xs text-muted-foreground">অ্যাকাউন্টের ধরন</dt>
            <dd className="mt-0.5 text-sm font-semibold text-foreground">
              {user.accountType === "admin"
                ? "অ্যাডমিন (Admin)"
                : "ব্যবহারকারী (User)"}
            </dd>
          </div>
        </dl>

        <DialogFooter className="border-t border-border pt-3 sm:flex-wrap sm:justify-end">
          {user.accountStatus !== "active" ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5 text-action"
              onClick={() => {
                onOpenChange(false)
                onStatusAction(user, "active")
              }}
            >
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              <span>পুনরায় সক্রিয়</span>
            </Button>
          ) : null}
          {user.accountStatus !== "suspended" ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5 text-status-pending"
              onClick={() => {
                onOpenChange(false)
                onStatusAction(user, "suspended")
              }}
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
              onClick={() => {
                onOpenChange(false)
                onStatusAction(user, "blocked")
              }}
            >
              <Ban className="size-3.5" aria-hidden="true" />
              <span>ব্লক করুন</span>
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
