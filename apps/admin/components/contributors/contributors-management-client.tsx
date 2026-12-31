"use client"

import { useState } from "react"
import { Download, Search } from "lucide-react"
import { cn } from "cn"
import { toBengaliNumber } from "@arogdisha/utils"

import { AdminEmptyState } from "@/components/shared/admin-empty-state"
import { ContributorUserCard } from "@/components/contributors/contributor-user-card"
import { UserDetailDrawer } from "@/components/contributors/user-detail-drawer"
import { UserStatusDialog } from "@/components/contributors/user-status-dialog"
import {
  type AccountStatus,
  type AdminUserSummary,
  type PaginationMeta,
} from "@arogdisha/contracts"
import { AdminPagination } from "@/components/shared/admin-pagination"
import { ROLE_GUIDE, ROLE_OPTIONS } from "@/constants/role.constant"
import { exportAdminCsv, statusBadge } from "@/lib/admin-display"
import { useAdminFilters } from "@/lib/use-admin-filters"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Input } from "@arogdisha/ui/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@arogdisha/ui/components/ui/select"

const ACCOUNT_TYPE_OPTIONS = [
  { value: "all", label: "সব ভূমিকা" },
  ...ROLE_OPTIONS,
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
  const activeRole = filters.params.get("role") ?? "all"
  const [pendingAction, setPendingAction] = useState<{
    user: AdminUserSummary
    nextStatus: AccountStatus
  } | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const activeUser = users.find(({ id }) => id === activeId) ?? null

  function handleExport() {
    exportAdminCsv("users.csv", [
      ["নাম", "ইমেইল", "ভূমিকা", "অবস্থা", "মোট অবদান"],
      ...users.map((user) => [
        user.name,
        user.email,
        ROLE_GUIDE[user.role].label,
        statusBadge(user.status).label,
        String(user.contributionsCount ?? 0),
      ]),
    ])
  }

  return (
    <div className="space-y-5">
      <div className="space-y-3 rounded-xl border border-border bg-card p-3.5 shadow-xs sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label="ভূমিকা অনুযায়ী দ্রুত ফিল্টার"
            className="flex flex-wrap gap-2"
          >
            {ACCOUNT_TYPE_OPTIONS.map((opt) => (
              <Button
                key={opt.value}
                type="button"
                variant="outline"
                size="sm"
                aria-pressed={activeRole === opt.value}
                onClick={() => filters.update("role", opt.value)}
                className={cn(
                  "min-h-9 rounded-full px-3.5",
                  activeRole === opt.value
                    ? "border-action bg-accent font-semibold text-primary"
                    : "text-muted-foreground",
                )}
              >
                {opt.label}
              </Button>
            ))}
          </div>
          <p className="text-xs font-medium text-muted-foreground sm:text-sm">
            মোট{" "}
            <span className="font-bold text-primary">
              {toBengaliNumber(meta.total)}
            </span>{" "}
            জন ব্যবহারকারী
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
          <div className="relative w-full sm:min-w-[220px] sm:max-w-xs sm:flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={filters.search}
              onChange={(e) => filters.setSearch(e.target.value)}
              aria-label="ব্যবহারকারী খুঁজুন"
              placeholder="নাম বা ইমেইল খুঁজুন"
              className="min-h-10 rounded-xl pl-9"
            />
          </div>

          <Select
            items={ACCOUNT_STATUS_OPTIONS}
            value={filters.params.get("status") ?? "all"}
            onValueChange={(val) => {
              if (val) filters.update("status", val)
            }}
          >
            <SelectTrigger
              aria-label="অ্যাকাউন্টের অবস্থা ফিল্টার"
              className="min-h-10 w-full rounded-xl bg-background sm:w-[180px]"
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

          <Button
            type="button"
            variant="outline"
            disabled={!users.length}
            onClick={handleExport}
            className="min-h-10 gap-2 rounded-xl text-primary sm:ml-auto"
          >
            <Download className="size-4" aria-hidden="true" />
            <span>এক্সপোর্ট</span>
          </Button>
        </div>
      </div>

      {feedback ? (
        <p
          role="status"
          className="rounded-xl border border-action/30 bg-accent px-4 py-2.5 text-sm font-medium text-primary"
        >
          {feedback}
        </p>
      ) : null}

      {users.length === 0 ? (
        <AdminEmptyState
          illustration="empty"
          title="কোনো ব্যবহারকারী পাওয়া যায়নি"
          description="নাম বা ইমেইলের বানান মিলিয়ে দেখুন।"
        >
          <Button type="button" variant="outline" onClick={filters.reset}>
            ফিল্টার রিসেট করুন
          </Button>
        </AdminEmptyState>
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

      {pendingAction ? (
        <UserStatusDialog
          user={pendingAction.user}
          nextStatus={pendingAction.nextStatus}
          onClose={(message) => {
            setPendingAction(null)
            setFeedback(message ?? null)
          }}
        />
      ) : null}
    </div>
  )
}
