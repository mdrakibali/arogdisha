"use client"

import { useState, useTransition } from "react"
import { Eye, EyeOff, Flag } from "lucide-react"
import { cn } from "cn"
import type {
  AdminCommunityDecision,
  AdminCommunityItem,
  PaginationMeta,
} from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"

import { decideCommunityItem } from "@/actions/community.action"
import { AdminEmptyState } from "@/components/shared/admin-empty-state"
import { AdminPagination } from "@/components/shared/admin-pagination"
import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import type { AdminActionState } from "@/lib/admin-action"
import { formatAdminDateTime, statusBadge } from "@/lib/admin-display"
import { useAdminFilters } from "@/lib/use-admin-filters"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { Button } from "@arogdisha/ui/components/ui/button"

const STATUS_TABS = [
  { id: "all", label: "সব" },
  { id: "PENDING", label: "অভিযোগে আটকে আছে" },
  { id: "VISIBLE", label: "দেখা যাচ্ছে" },
  { id: "HIDDEN", label: "লুকানো" },
] as const

const KIND_LABEL = {
  QUESTION: "প্রশ্ন",
  NOTICE: "খবর",
  BLOOD: "রক্ত দরকার",
} as const

export function CommunityQueue({
  data,
  meta,
}: {
  data: AdminCommunityItem[]
  meta: PaginationMeta
}) {
  const filters = useAdminFilters()
  const status = filters.params.get("status") ?? "all"
  const [result, setResult] = useState<AdminActionState | null>(null)
  const [pending, startTransition] = useTransition()

  function decide(
    item: AdminCommunityItem,
    next: AdminCommunityDecision["status"],
  ) {
    startTransition(async () => {
      setResult(await decideCommunityItem(item.targetType, item.id, next))
    })
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          পোস্ট ও মন্তব্য
        </h1>
        <p className="max-w-3xl text-sm text-muted-foreground sm:text-base">
          লেখা সঙ্গে সঙ্গে প্রকাশ পায়। তিনজন অভিযোগ করলে নিজে থেকে আটকে যায়, তখন
          এখানে সিদ্ধান্ত দিন। বেশি অভিযোগ থাকা লেখা আগে দেখানো হয়।
        </p>
      </div>

      <div
        role="group"
        aria-label="অবস্থা অনুযায়ী দেখুন"
        className="flex flex-wrap gap-2"
      >
        {STATUS_TABS.map((tab) => (
          <Button
            key={tab.id}
            type="button"
            variant="outline"
            aria-pressed={status === tab.id}
            onClick={() => filters.update("status", tab.id)}
            className={cn(
              "min-h-10 rounded-full px-4",
              status === tab.id
                ? "border-action bg-accent font-semibold text-primary"
                : "text-muted-foreground",
            )}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {result?.message ? (
        <FormAlert
          variant={result.status === "error" ? "error" : "success"}
          message={result.message}
        />
      ) : null}

      {data.length ? (
        <ul className="space-y-3">
          {data.map((item) => (
            <li
              key={item.id}
              className="space-y-3 rounded-xl border border-border bg-card p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
                <span className="font-semibold text-primary">
                  {item.authorName}
                </span>
                <span>
                  {item.targetType === "comment"
                    ? "মন্তব্য"
                    : item.kind
                      ? KIND_LABEL[item.kind]
                      : "পোস্ট"}
                </span>
                <span>{formatAdminDateTime(item.createdAt)}</span>
                <AdminStatusBadge {...statusBadge(item.status)} />
                {item.reports ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-destructive">
                    <Flag className="size-3.5" aria-hidden="true" />
                    {toBengaliNumber(item.reports)}টি অভিযোগ
                  </span>
                ) : null}
              </div>
              <p className="text-base break-words whitespace-pre-line text-foreground">
                {item.body}
              </p>
              <div className="flex flex-wrap gap-2">
                {item.status !== "VISIBLE" ? (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={pending}
                    onClick={() => decide(item, "VISIBLE")}
                    className="min-h-10 gap-1.5 text-action"
                  >
                    <Eye className="size-4" aria-hidden="true" />
                    ঠিক আছে, দেখান
                  </Button>
                ) : null}
                {item.status !== "HIDDEN" ? (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={pending}
                    onClick={() => decide(item, "HIDDEN")}
                    className="min-h-10 gap-1.5 text-destructive"
                  >
                    <EyeOff className="size-4" aria-hidden="true" />
                    লুকান
                  </Button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <AdminEmptyState
          illustration="done"
          title="এখানে কোনো লেখা নেই"
          description="নতুন পোস্ট বা অভিযোগ এলে এখানে দেখা যাবে।"
        />
      )}

      <AdminPagination
        meta={meta}
        changeLimit={(value) => filters.update("limit", value)}
      />
    </div>
  )
}
