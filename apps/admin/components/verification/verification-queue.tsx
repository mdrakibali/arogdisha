"use client"

import Link from "next/link"
import { Button } from "@arogdisha/ui/components/ui/button"
import { AdminPagination } from "@/components/shared/admin-pagination"
import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { AdminToolbar } from "@/components/shared/admin-toolbar"
import { RecordVerificationClient } from "@/components/verification/record-verification-client"
import { statusBadge } from "@/lib/admin-display"
import { useAdminFilters } from "@/lib/use-admin-filters"
import type { getVerification } from "@/services/verification.service"

export function VerificationQueue({
  queue,
  active,
  sources,
}: Awaited<ReturnType<typeof getVerification>>) {
  const filters = useAdminFilters()
  return (
    <div className="space-y-5">
      <AdminToolbar
        searchPlaceholder="যাচাইয়ের রেকর্ড খুঁজুন"
        searchValue={filters.search}
        onSearchChange={filters.setSearch}
        statusValue={filters.params.get("status") ?? "all"}
        onStatusChange={(value) => filters.update("status", value)}
        areaValue={filters.params.get("area") ?? "all"}
        onAreaChange={(value) => filters.update("area", value)}
      />
      <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0">
        {queue.data.map((item) => {
          const query = new URLSearchParams(filters.params)
          query.set("id", item.entityId)
          const isCurrent = active?.entityId === item.entityId
          return (
            <Button
              key={`${item.entityType}-${item.entityId}`}
              variant="outline"
              aria-current={isCurrent ? "true" : undefined}
              className={
                isCurrent
                  ? "min-h-10 shrink-0 rounded-full border-action bg-accent text-primary"
                  : "min-h-10 shrink-0 rounded-full"
              }
              render={<Link href={`/verification?${query}`} />}
            >
              <span>{item.name}</span>
              <AdminStatusBadge {...statusBadge(item.verificationStatus)} />
            </Button>
          )
        })}
      </div>
      <AdminPagination
        meta={queue.meta}
        changeLimit={(value) => filters.update("limit", value)}
      />
      {active ? (
        <RecordVerificationClient
          key={`${active.entityId}-${active.version}`}
          record={active}
          sources={sources}
        />
      ) : (
        <p className="rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">
          যাচাইয়ের জন্য কোনো রেকর্ড পাওয়া যায়নি।
        </p>
      )}
    </div>
  )
}
