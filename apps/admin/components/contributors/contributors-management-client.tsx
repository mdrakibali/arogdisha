"use client"

import { useState } from "react"
import { Search } from "lucide-react"

import { ContributorUserCard } from "@/components/contributors/contributor-user-card"
import { UserDetailDrawer } from "@/components/contributors/user-detail-drawer"
import {
  USER_ROLES,
  type AccountStatus,
  type AdminUserSummary,
  type PaginationMeta,
} from "@arogdisha/contracts"
import { changeUserStatus } from "@/actions/users.action"
import { AdminPagination } from "@/components/shared/admin-pagination"
import { statusBadge } from "@/lib/admin-display"
import { useAdminFilters } from "@/lib/use-admin-filters"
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

const ACCOUNT_TYPE_OPTIONS = [
  { value: "all", label: "সব ভূমিকা" },
  ...USER_ROLES.map((value) => ({ value, label: value })),
]
const ACCOUNT_STATUS_OPTIONS = [
  { value: "all", label: "সব অবস্থা" },
  { value: "ACTIVE", label: "সক্রিয়" },
  { value: "SUSPENDED", label: "স্থগিত" },
]

export function ContributorsManagementClient({
  users,
  meta,
}: {
  users: AdminUserSummary[]
  meta: PaginationMeta
}) {
  const filters = useAdminFilters()
  const [pendingAction, setPendingAction] = useState<{
    user: AdminUserSummary
    nextStatus: AccountStatus
  } | null>(null)
  const [actionReason, setActionReason] = useState("")
  const [feedback, setFeedback] = useState<string | null>(null)
  const [inProgress, setInProgress] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const activeUser = users.find(({ id }) => id === activeId) ?? null

  async function confirmStatusChange() {
    if (!pendingAction || inProgress) return
    setInProgress(true)
    const result = await changeUserStatus(pendingAction.user.id, {
      status: pendingAction.nextStatus,
      reason: actionReason,
    })
    setFeedback(result.message ?? null)
    if (result.status === "success") {
      setPendingAction(null)
      setActionReason("")
    }
    setInProgress(false)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2.5 rounded-lg border border-border bg-card p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3 sm:rounded-xl sm:p-4">
        <div className="relative w-full sm:min-w-[220px] sm:max-w-xs sm:flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={filters.search}
            onChange={(e) => filters.setSearch(e.target.value)}
            aria-label="ব্যবহারকারী খুঁজুন"
            placeholder="নাম, ইমেইল বা এলাকা খুঁজুন"
            className="min-h-10 rounded-lg pl-9"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-3">
          <Select
            items={ACCOUNT_TYPE_OPTIONS}
            value={filters.params.get("role") ?? "all"}
            onValueChange={(val) => {
              if (val) filters.update("role", val)
            }}
          >
            <SelectTrigger
              aria-label="অ্যাকাউন্টের ধরন ফিল্টার"
              className="min-h-10 w-full rounded-lg bg-background sm:w-[160px]"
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
            value={filters.params.get("status") ?? "all"}
            onValueChange={(val) => {
              if (val) filters.update("status", val)
            }}
          >
            <SelectTrigger
              aria-label="অ্যাকাউন্টের অবস্থা ফিল্টার"
              className="min-h-10 w-full rounded-lg bg-background sm:w-[180px]"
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
      </div>

      {feedback && !pendingAction ? (
        <p
          role="status"
          className="rounded-lg border border-action/30 bg-accent px-4 py-2.5 text-sm font-medium text-primary"
        >
          {feedback}
        </p>
      ) : null}

      {users.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">
            নির্বাচিত ফিল্টারে কোনো ব্যবহারকারী পাওয়া যায়নি।
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={filters.reset}
            className="mt-3 text-primary"
          >
            ফিল্টার রিসেট করুন
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {users.map((user) => (
            <ContributorUserCard
              key={user.id}
              user={user}
              onViewDetails={(target) => setActiveId(target.id)}
              onStatusAction={(target, nextStatus) => (
                setFeedback(null),
                setPendingAction({ user: target, nextStatus })
              )}
            />
          ))}
        </div>
      )}

      <AdminPagination
        meta={meta}
        changeLimit={(value) => filters.update("limit", value)}
      />

      <UserDetailDrawer
        user={activeUser}
        open={activeUser !== null}
        onOpenChange={(open) => {
          if (!open) setActiveId(null)
        }}
        onStatusAction={(user, nextStatus) => (
          setFeedback(null),
          setPendingAction({ user, nextStatus })
        )}
      />

      <AlertDialog
        open={Boolean(pendingAction)}
        onOpenChange={(open) => {
          if (!open && !inProgress) {
            setPendingAction(null)
            setFeedback(null)
            setActionReason("")
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg font-bold text-primary">
              {pendingAction
                ? `${pendingAction.user.name}-কে "${statusBadge(pendingAction.nextStatus).label}" করতে চান?`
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
            placeholder="কারণ লিখুন (আবশ্যক)"
          />

          {feedback && (
            <p role="alert" className="text-sm text-destructive">
              {feedback}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={inProgress}>
              বাতিল করুন
            </AlertDialogCancel>
            <AlertDialogAction
              variant={
                pendingAction?.nextStatus === "ACTIVE"
                  ? "action"
                  : "destructive"
              }
              disabled={inProgress || actionReason.trim().length < 3}
              onClick={(event) => {
                event.preventDefault()
                void confirmStatusChange()
              }}
            >
              নিশ্চিত করুন
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
