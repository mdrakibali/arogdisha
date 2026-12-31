"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import {
  ArrowUpRight,
  Droplets,
  Eye,
  EyeOff,
  Flag,
  HelpCircle,
  Megaphone,
  MessageSquare,
  Search,
} from "lucide-react"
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
import { webUrl } from "@/lib/api-configuration"
import { useAdminFilters } from "@/lib/use-admin-filters"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Input } from "@arogdisha/ui/components/ui/input"

const STATUS_TABS = [
  { id: "all", label: "সব" },
  { id: "REPORTED", label: "অভিযোগসহ" },
  { id: "PENDING", label: "অভিযোগে আটকে আছে" },
  { id: "VISIBLE", label: "দেখা যাচ্ছে" },
  { id: "HIDDEN", label: "লুকানো" },
] as const

const REPORT_REASON_LABELS = {
  BROKER: "দালাল বা বিজ্ঞাপন",
  WRONG: "ভুল বা বিপজ্জনক তথ্য",
  ABUSE: "গালি বা অপমান",
  PRIVATE: "কারও ব্যক্তিগত তথ্য",
} as const

const KIND_FILTERS = [
  { id: "all", label: "সব ধরন" },
  { id: "BLOOD", label: "রক্ত দরকার" },
  { id: "QUESTION", label: "প্রশ্ন" },
  { id: "NOTICE", label: "খবর" },
  { id: "comment", label: "মন্তব্য" },
] as const

function itemKindMeta(item: AdminCommunityItem) {
  if (item.targetType === "comment") {
    return {
      key: "comment",
      label: "মন্তব্য",
      Icon: MessageSquare,
      className: "border-border bg-muted text-muted-foreground",
    }
  }
  if (item.kind === "BLOOD") {
    return {
      key: "BLOOD",
      label: "রক্ত দরকার",
      Icon: Droplets,
      className: "border-destructive/30 bg-destructive/10 text-destructive",
    }
  }
  if (item.kind === "NOTICE") {
    return {
      key: "NOTICE",
      label: "খবর",
      Icon: Megaphone,
      className: "border-status-pending/30 bg-status-pending/10 text-status-pending",
    }
  }
  return {
    key: "QUESTION",
    label: "প্রশ্ন",
    Icon: HelpCircle,
    className: "border-action/30 bg-accent text-action",
  }
}

export function CommunityQueue({
  data,
  meta,
}: {
  data: AdminCommunityItem[]
  meta: PaginationMeta
}) {
  const filters = useAdminFilters()
  const status = filters.params.get("status") ?? "all"
  const [kindFilter, setKindFilter] = useState<string>("all")
  const [query, setQuery] = useState("")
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

  const normalizedQuery = query.trim().toLowerCase()
  const visibleItems = data.filter((item) => {
    const kind = itemKindMeta(item).key
    if (kindFilter !== "all" && kind !== kindFilter) return false
    if (!normalizedQuery) return true
    return (
      item.body.toLowerCase().includes(normalizedQuery) ||
      item.authorName.toLowerCase().includes(normalizedQuery)
    )
  })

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

      <div className="space-y-3 rounded-xl border border-border bg-card p-3.5 shadow-xs sm:p-4">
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

        <div className="flex flex-col gap-2.5 border-t border-border pt-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div
            role="group"
            aria-label="ধরন অনুযায়ী ফিল্টার"
            className="flex flex-wrap gap-1.5"
          >
            {KIND_FILTERS.map((kind) => (
              <Button
                key={kind.id}
                type="button"
                variant="ghost"
                size="sm"
                aria-pressed={kindFilter === kind.id}
                onClick={() => setKindFilter(kind.id)}
                className={cn(
                  "min-h-8 rounded-full px-3 text-xs",
                  kindFilter === kind.id
                    ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
                    : "bg-muted/70 text-muted-foreground hover:text-primary",
                )}
              >
                {kind.label}
              </Button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative w-full sm:w-56">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="পোস্ট বা লেখকের নাম খুঁজুন"
                placeholder="লেখা বা নাম খুঁজুন"
                className="min-h-9 rounded-xl pl-9 text-sm"
              />
            </div>
            <span className="shrink-0 text-xs font-medium text-muted-foreground">
              {toBengaliNumber(visibleItems.length)}টি দেখাচ্ছে
            </span>
          </div>
        </div>
      </div>

      {result?.message ? (
        <FormAlert
          variant={result.status === "error" ? "error" : "success"}
          message={result.message}
        />
      ) : null}

      {visibleItems.length ? (
        <ul className="space-y-3">
          {visibleItems.map((item) => {
            const kind = itemKindMeta(item)
            const KindIcon = kind.Icon
            const postHref =
              item.targetType === "post" && webUrl
                ? `${webUrl.replace(/\/$/, "")}/community/${encodeURIComponent(item.id)}`
                : null

            return (
              <li
                key={item.id}
                className={cn(
                  "space-y-3 rounded-xl border bg-card p-4 shadow-xs sm:p-5",
                  item.reports > 0
                    ? "border-destructive/30 bg-destructive/[0.02]"
                    : "border-border",
                )}
              >
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 text-sm text-muted-foreground">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                      kind.className,
                    )}
                  >
                    <KindIcon className="size-3.5" aria-hidden="true" />
                    {kind.label}
                  </span>
                  <span className="font-semibold text-primary">
                    {item.authorName}
                  </span>
                  <span>{formatAdminDateTime(item.createdAt)}</span>
                  <AdminStatusBadge {...statusBadge(item.status)} />
                  {item.reports ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-semibold text-destructive">
                      <Flag className="size-3.5" aria-hidden="true" />
                      {toBengaliNumber(item.reports)}টি অভিযোগ
                    </span>
                  ) : null}
                </div>
                <p className="text-base break-words whitespace-pre-line text-foreground">
                  {item.body}
                </p>
                {item.reportReasons?.length ? (
                  <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-destructive/20 bg-destructive/[0.04] px-3 py-2 text-xs">
                    <span className="font-semibold text-destructive">
                      অভিযোগের কারণ:
                    </span>
                    {item.reportReasons.map(({ reason, count }) => (
                      <span
                        key={reason}
                        className="inline-flex items-center gap-1 rounded-full bg-background px-2.5 py-0.5 font-medium text-foreground ring-1 ring-destructive/20"
                      >
                        {REPORT_REASON_LABELS[reason]}
                        <span className="font-bold text-destructive">
                          · {toBengaliNumber(count)}
                        </span>
                      </span>
                    ))}
                  </div>
                ) : null}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {item.status !== "VISIBLE" || item.reports > 0 ? (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={pending}
                      onClick={() => decide(item, "VISIBLE")}
                      className="min-h-10 gap-1.5 rounded-xl text-action"
                    >
                      <Eye className="size-4" aria-hidden="true" />
                      {item.status === "VISIBLE"
                        ? "অভিযোগ বাতিল করুন"
                        : "ঠিক আছে, দেখান"}
                    </Button>
                  ) : null}
                  {item.status !== "HIDDEN" ? (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={pending}
                      onClick={() => decide(item, "HIDDEN")}
                      className="min-h-10 gap-1.5 rounded-xl text-destructive"
                    >
                      <EyeOff className="size-4" aria-hidden="true" />
                      লুকান
                    </Button>
                  ) : null}
                  {postHref ? (
                    <Button
                      variant="ghost"
                      className="min-h-10 gap-1.5 rounded-xl text-primary sm:ml-auto"
                      render={
                        <Link
                          href={postHref}
                          target="_blank"
                          rel="noopener noreferrer"
                        />
                      }
                    >
                      ওয়েবে দেখুন
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </Button>
                  ) : null}
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <AdminEmptyState
          illustration="done"
          title="এখানে কোনো লেখা নেই"
          description={
            data.length
              ? "ফিল্টার বদলে দেখুন।"
              : "নতুন পোস্ট বা অভিযোগ এলে এখানে দেখা যাবে।"
          }
        >
          {data.length ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setKindFilter("all")
                setQuery("")
              }}
            >
              ফিল্টার রিসেট করুন
            </Button>
          ) : null}
        </AdminEmptyState>
      )}

      <AdminPagination
        meta={meta}
        changeLimit={(value) => filters.update("limit", value)}
      />
    </div>
  )
}
