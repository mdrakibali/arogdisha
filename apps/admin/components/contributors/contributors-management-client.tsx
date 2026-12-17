"use client"

import { useMemo, useState } from "react"
import { Search } from "lucide-react"

import { ContributorUserCard } from "@/components/contributors/contributor-user-card"
import { UserDetailDrawer } from "@/components/contributors/user-detail-drawer"
import {
  ACCOUNT_STATUS_OPTIONS,
  ACCOUNT_TYPE_OPTIONS,
  USER_STATUS_META,
} from "@/constants/contributors.constant"
import type {
  ManagedUserAccountStatus,
  ManagedUserRecord,
} from "@/types/admin.type"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@arogdisha/ui/components/ui/alert-dialog"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Input } from "@arogdisha/ui/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@arogdisha/ui/components/ui/select"
import { Textarea } from "@arogdisha/ui/components/ui/textarea"

export function ContributorsManagementClient({
  initialUsers,
}: {
  readonly initialUsers: readonly ManagedUserRecord[]
}) {
  const [users, setUsers] = useState<readonly ManagedUserRecord[]>(initialUsers)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [pendingAction, setPendingAction] = useState<{
    user: ManagedUserRecord
    nextStatus: ManagedUserAccountStatus
  } | null>(null)
  const [actionReason, setActionReason] = useState("")
  const [feedback, setFeedback] = useState<string | null>(null)
  const [activeUser, setActiveUser] = useState<ManagedUserRecord | null>(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return users.filter((u) => {
      if (q) {
        const match =
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.area.toLowerCase().includes(q)
        if (!match) return false
      }
      if (statusFilter !== "all" && u.accountStatus !== statusFilter) {
        return false
      }
      if (typeFilter !== "all" && u.accountType !== typeFilter) {
        return false
      }
      return true
    })
  }, [users, search, statusFilter, typeFilter])

  function confirmStatusChange() {
    if (!pendingAction) return
    setUsers((prev) =>
      prev.map((u) =>
        u.id === pendingAction.user.id
          ? { ...u, accountStatus: pendingAction.nextStatus }
          : u,
      ),
    )
    const statusLabel = USER_STATUS_META[pendingAction.nextStatus].label
    setFeedback(
      `${pendingAction.user.name}-এর অ্যাকাউন্ট অবস্থা "${statusLabel}" করা হয়েছে (ডেমো)।`,
    )
    setPendingAction(null)
    setActionReason("")
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4">
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="ব্যবহারকারী খুঁজুন"
            placeholder="নাম, ইমেইল বা এলাকা খুঁজুন"
            className="pl-9"
          />
        </div>

        <Select
          items={ACCOUNT_TYPE_OPTIONS}
          value={typeFilter}
          onValueChange={(val) => {
            if (val) setTypeFilter(val)
          }}
        >
          <SelectTrigger
            aria-label="অ্যাকাউন্টের ধরন ফিল্টার"
            className="w-[160px] bg-background"
          >
            <SelectValue placeholder="সব ধরন" />
          </SelectTrigger>
          <SelectContent>
            {ACCOUNT_TYPE_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          items={ACCOUNT_STATUS_OPTIONS}
          value={statusFilter}
          onValueChange={(val) => {
            if (val) setStatusFilter(val)
          }}
        >
          <SelectTrigger
            aria-label="অ্যাকাউন্টের অবস্থা ফিল্টার"
            className="w-[180px] bg-background"
          >
            <SelectValue placeholder="সব অবস্থা" />
          </SelectTrigger>
          <SelectContent>
            {ACCOUNT_STATUS_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {feedback ? (
        <p
          role="status"
          className="rounded-lg border border-action/30 bg-accent px-4 py-2.5 text-sm font-medium text-primary"
        >
          {feedback}
        </p>
      ) : null}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">
            নির্বাচিত ফিল্টারে কোনো ব্যবহারকারী পাওয়া যায়নি।
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setSearch("")
              setStatusFilter("all")
            }}
            className="mt-3 text-primary"
          >
            ফিল্টার রিসেট করুন
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((user) => (
            <ContributorUserCard
              key={user.id}
              user={user}
              onViewDetails={setActiveUser}
              onStatusAction={(target, nextStatus) =>
                setPendingAction({ user: target, nextStatus })
              }
            />
          ))}
        </div>
      )}

      <UserDetailDrawer
        user={activeUser}
        statusLabel={
          activeUser ? USER_STATUS_META[activeUser.accountStatus].label : ""
        }
        statusClassName={
          activeUser ? USER_STATUS_META[activeUser.accountStatus].className : ""
        }
        open={activeUser !== null}
        onOpenChange={(open) => {
          if (!open) setActiveUser(null)
        }}
        onStatusAction={(user, nextStatus) =>
          setPendingAction({ user, nextStatus })
        }
      />

      <AlertDialog
        open={Boolean(pendingAction)}
        onOpenChange={(open) => {
          if (!open) setPendingAction(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg font-bold text-primary">
              {pendingAction
                ? `${pendingAction.user.name}-কে "${USER_STATUS_META[pendingAction.nextStatus].label}" করতে চান?`
                : ""}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-muted-foreground">
              এই পরিবর্তনটি অডিট লগে সংরক্ষিত হবে। প্রয়োজনে কারণ উল্লেখ করুন।
            </AlertDialogDescription>
          </AlertDialogHeader>

          <Textarea
            value={actionReason}
            onChange={(e) => setActionReason(e.target.value)}
            rows={2}
            placeholder="কারণ লিখুন (ঐচ্ছিক)"
          />

          <AlertDialogFooter>
            <AlertDialogCancel>বাতিল করুন</AlertDialogCancel>
            <AlertDialogAction
              variant={
                pendingAction?.nextStatus === "active"
                  ? "action"
                  : "destructive"
              }
              onClick={confirmStatusChange}
            >
              নিশ্চিত করুন
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
