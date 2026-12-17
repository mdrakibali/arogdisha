"use client"

import { Ban, CheckCircle2, PauseCircle } from "lucide-react"

import type {
  ManagedUserAccountStatus,
  ManagedUserRecord,
} from "@/mocks/admin.mock"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@arogdisha/ui/components/ui/sheet"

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
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader className="border-b border-border pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={statusClassName}>{statusLabel}</Badge>
            <Badge variant="secondary">
              {user.accountType === "admin" ? "অ্যাডমিন" : "ব্যবহারকারী"}
            </Badge>
          </div>
          <SheetTitle className="text-xl font-bold text-primary">
            {user.name}
          </SheetTitle>
          <SheetDescription>{user.email}</SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
          <div className="rounded-lg border border-border bg-muted/40 p-3">
            <p className="text-xs text-muted-foreground">এলাকা / উপজেলা</p>
            <p className="mt-0.5 text-sm font-semibold text-foreground">
              {user.area}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-muted/40 p-3">
            <p className="text-xs text-muted-foreground">মোট অবদান</p>
            <p className="mt-0.5 text-sm font-semibold text-foreground">
              {user.contributionsCount}টি তথ্য / সংশোধন প্রস্তাব
            </p>
          </div>
          <div className="rounded-lg border border-border bg-muted/40 p-3">
            <p className="text-xs text-muted-foreground">অ্যাকাউন্টের ধরন</p>
            <p className="mt-0.5 text-sm font-semibold text-foreground">
              {user.accountType === "admin"
                ? "অ্যাডমিন (Admin)"
                : "ব্যবহারকারী (User)"}
            </p>
          </div>
        </div>

        <SheetFooter className="border-t border-border pt-4 sm:flex-row sm:flex-wrap">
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
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
