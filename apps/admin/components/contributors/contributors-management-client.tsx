"use client"

import { useMemo, useState } from "react"
import { Ban, CheckCircle2, Eye, PauseCircle, Search } from "lucide-react"

import { UserDetailDrawer } from "@/components/contributors/user-detail-drawer"
import type {
  ManagedUserAccountStatus,
  ManagedUserRecord,
} from "@/mocks/admin.mock"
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
import { Badge } from "@arogdisha/ui/components/ui/badge"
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

type ContributorsManagementClientProps = {
  readonly initialUsers: readonly ManagedUserRecord[]
}

const ACCOUNT_STATUS_OPTIONS = [
  { value: "all", label: "সব অবস্থা" },
  { value: "active", label: "সক্রিয়" },
  { value: "suspended", label: "সাময়িক স্থগিত" },
  { value: "blocked", label: "ব্লক করা" },
] as const

const ROLE_OPTIONS = [
  { value: "সাধারণ ব্যবহারকারী", label: "সাধারণ ব্যবহারকারী" },
  { value: "বিশ্বস্ত তথ্যদাতা", label: "বিশ্বস্ত তথ্যদাতা" },
  { value: "এলাকাভিত্তিক যাচাইকারী", label: "এলাকাভিত্তিক যাচাইকারী" },
  { value: "প্রধান অ্যাডমিন", label: "প্রধান অ্যাডমিন" },
] as const

const STATUS_META: Record<
  ManagedUserAccountStatus,
  { label: string; className: string }
> = {
  active: {
    label: "সক্রিয়",
    className: "bg-status-verified-bg text-status-verified",
  },
  suspended: {
    label: "সাময়িক স্থগিত",
    className: "bg-status-pending-bg text-status-pending",
  },
  blocked: {
    label: "ব্লক করা",
    className: "bg-destructive/10 text-destructive",
  },
}

export function ContributorsManagementClient({
  initialUsers,
}: ContributorsManagementClientProps) {
  const [users, setUsers] = useState<readonly ManagedUserRecord[]>(initialUsers)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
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
      return true
    })
  }, [users, search, statusFilter])

  function confirmStatusChange() {
    if (!pendingAction) return
    setUsers((prev) =>
      prev.map((u) =>
        u.id === pendingAction.user.id
          ? { ...u, accountStatus: pendingAction.nextStatus }
          : u,
      ),
    )
    const statusLabel = STATUS_META[pendingAction.nextStatus].label
    setFeedback(
      `${pendingAction.user.name}-এর অ্যাকাউন্ট অবস্থা "${statusLabel}" করা হয়েছে (ডেমো)।`,
    )
    setPendingAction(null)
    setActionReason("")
  }

  function updateRole(userId: string, nextRole: string) {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u)),
    )
    setFeedback(`ব্যবহারকারীর ভূমিকা "${nextRole}"-এ হালনাগাদ হয়েছে (ডেমো)।`)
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
            placeholder="নাম, ইমেইল বা এলাকা খুঁজুন"
            className="pl-9"
          />
        </div>

        <Select
          items={ACCOUNT_STATUS_OPTIONS}
          value={statusFilter}
          onValueChange={(val) => {
            if (val) setStatusFilter(val)
          }}
        >
          <SelectTrigger className="w-[180px] bg-background">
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
          {filtered.map((user) => {
            const meta = STATUS_META[user.accountStatus]
            return (
              <article
                key={user.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-bold text-primary">
                        {user.name}
                      </h2>
                      <p className="text-xs text-muted-foreground sm:text-sm">
                        {user.email} · {user.area}
                      </p>
                    </div>
                    <Badge className={meta.className}>{meta.label}</Badge>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    মোট অবদান: {user.contributionsCount}টি · ধরন:{" "}
                    {user.group === "staff" ? "অ্যাডমিন / স্টাফ" : "নাগরিক"}
                  </p>
                </div>

                <div className="space-y-3 border-t border-border pt-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-muted-foreground">
                      ভূমিকা
                    </span>
                    <Select
                      items={ROLE_OPTIONS}
                      value={user.role}
                      onValueChange={(val) => {
                        if (val) updateRole(user.id, val)
                      }}
                    >
                      <SelectTrigger className="w-[210px] bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ROLE_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="gap-1.5 text-primary"
                      onClick={() => setActiveUser(user)}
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
                        onClick={() =>
                          setPendingAction({ user, nextStatus: "active" })
                        }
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
                        onClick={() =>
                          setPendingAction({ user, nextStatus: "suspended" })
                        }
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
                        onClick={() =>
                          setPendingAction({ user, nextStatus: "blocked" })
                        }
                      >
                        <Ban className="size-3.5" aria-hidden="true" />
                        <span>ব্লক করুন</span>
                      </Button>
                    ) : null}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <UserDetailDrawer
        user={activeUser}
        statusLabel={
          activeUser ? STATUS_META[activeUser.accountStatus].label : ""
        }
        statusClassName={
          activeUser ? STATUS_META[activeUser.accountStatus].className : ""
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
                ? `${pendingAction.user.name}-কে "${STATUS_META[pendingAction.nextStatus].label}" করতে চান?`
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
