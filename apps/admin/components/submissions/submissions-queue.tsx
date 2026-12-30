"use client"

import Link from "next/link"
import type { PaginationMeta } from "@arogdisha/contracts"
import type { AdminContributionQueueItemSchema } from "@arogdisha/contracts/validators/community"
import type { z } from "zod"
import { Button } from "@arogdisha/ui/components/ui/button"

import { AdminEmptyState } from "@/components/shared/admin-empty-state"
import { AdminPagination } from "@/components/shared/admin-pagination"
import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { AdminToolbar } from "@/components/shared/admin-toolbar"
import {
  UNATTENDED_FILTER,
  UNATTENDED_OPTION,
} from "@/constants/moderation.constant"
import { UndoPublication } from "@/components/shared/undo-publication"
import { statusBadge } from "@/lib/admin-display"
import { categoryLabel, contributionTitle } from "@/lib/moderation-display"
import { useAdminFilters } from "@/lib/use-admin-filters"

const statuses = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "NEEDS_REVISION",
  "WITHDRAWN",
].map((value) => ({
  value,
  label: statusBadge(value).label,
}))

export function SubmissionsQueue({
  data,
  meta,
}: {
  data: z.output<typeof AdminContributionQueueItemSchema>[]
  meta: PaginationMeta
}) {
  const filters = useAdminFilters()
  const showsUnattended = filters.params.get("status") === UNATTENDED_FILTER
  return (
    <div className="space-y-4">
      <AdminToolbar
        searchPlaceholder="প্রতিষ্ঠান বা অবদান খুঁজুন"
        searchValue={filters.search}
        onSearchChange={filters.setSearch}
        statusValue={filters.params.get("status") ?? "all"}
        statusOptions={[
          { value: "all", label: "সব অবস্থা" },
          ...statuses,
          UNATTENDED_OPTION,
        ]}
        onStatusChange={(value) => filters.update("status", value)}
        areaValue={filters.params.get("area") ?? "all"}
        onAreaChange={(value) => filters.update("area", value)}
      />
      {data.length === 0 && (
        <AdminEmptyState
          illustration="done"
          title="সব অনুরোধ দেখা শেষ"
          description="কেউ নতুন তথ্য বা সংশোধন পাঠালে এখানে আসবে।"
        />
      )}
      {data.map((item) => (
        <article
          key={item.id}
          className="flex flex-col justify-between gap-3.5 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5"
        >
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-semibold text-primary">
                {categoryLabel(item.category)}
              </span>
              <AdminStatusBadge {...statusBadge(item.status)} />
            </div>
            <h2 className="text-base font-bold text-primary sm:text-lg">
              {contributionTitle(item)}
            </h2>
            <p className="truncate text-sm text-muted-foreground">
              {item.sourceNote ?? item.submittedByName}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2 border-t border-border pt-3 sm:border-t-0 sm:pt-0">
            <Button
              variant="outline"
              size="sm"
              className="min-h-10 flex-1 rounded-lg text-primary sm:flex-none"
              render={<Link href={`/submissions/${item.id}`} />}
            >
              পর্যালোচনা
            </Button>
            {showsUnattended ? (
              <UndoPublication
                kind="contribution"
                id={item.id}
                updatedAt={item.updatedAt}
              />
            ) : null}
            {item.status === "PENDING" && (
              <>
                <Button
                  variant="action"
                  size="sm"
                  className="min-h-10 flex-1 rounded-lg sm:flex-none"
                  render={<Link href={`/submissions/${item.id}#sub-reason`} />}
                >
                  অনুমোদন
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="min-h-10 flex-1 rounded-lg text-destructive sm:flex-none"
                  render={<Link href={`/submissions/${item.id}#sub-reason`} />}
                >
                  বাতিল
                </Button>
              </>
            )}
          </div>
        </article>
      ))}
      <AdminPagination
        meta={meta}
        changeLimit={(value) => filters.update("limit", value)}
      />
    </div>
  )
}
