"use client"

import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import type { AdminAuditEventItem, PaginationMeta } from "@arogdisha/contracts"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@arogdisha/ui/components/ui/table"

import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { AdminPagination } from "@/components/shared/admin-pagination"
import { AdminToolbar } from "@/components/shared/admin-toolbar"
import {
  exportAdminCsv,
  formatAdminDate,
  statusBadge,
} from "@/lib/admin-display"
import { useAdminFilters } from "@/lib/use-admin-filters"

function eventHref(item: AdminAuditEventItem) {
  if (!item.entityId) return undefined
  const base = new Map([
    ["doctor", "doctors"],
    ["review", "reviews"],
    ["contribution", "submissions"],
    ["test_price", "test-prices"],
    ["specialty", "specialties"],
    ["medical_test", "medical-tests"],
    ["ambulance", "pharmacies-ambulances"],
  ]).get(item.entityType)
  return base ? `/${base}/${encodeURIComponent(item.entityId)}` : undefined
}

export function AuditLogTable({
  data,
  meta,
}: {
  data: AdminAuditEventItem[]
  meta: PaginationMeta
}) {
  const filters = useAdminFilters()
  const action = filters.params.get("status") ?? "all"
  const entity = filters.params.get("area") ?? "all"
  const filterOptions = (values: string[]) =>
    [...new Set(values.filter((value) => value !== "all"))].map((value) => ({
      value,
      label: value,
    }))
  return (
    <div className="space-y-5 rounded-xl border border-border bg-card p-6">
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-primary">কার্যক্রমের ইতিহাস</h2>
        <p className="text-sm text-muted-foreground">
          সংরক্ষিত অডিট ইভেন্ট ও পরিবর্তনের সময়।
        </p>
      </div>
      <AdminToolbar
        searchPlaceholder="রেকর্ড, ব্যক্তি বা ইভেন্ট খুঁজুন"
        searchValue={filters.search}
        onSearchChange={filters.setSearch}
        statusValue={action}
        statusOptions={[
          { value: "all", label: "সব সিদ্ধান্ত" },
          ...filterOptions([action, ...data.map(({ action }) => action)]),
        ]}
        onStatusChange={(value) => filters.update("status", value)}
        areaValue={entity}
        areaOptions={[
          { value: "all", label: "সব রেকর্ডের ধরন" },
          ...filterOptions([
            entity,
            ...data.map(({ entityType }) => entityType),
          ]),
        ]}
        onAreaChange={(value) => filters.update("area", value)}
        onExport={() =>
          exportAdminCsv("audit.csv", [
            ["ইভেন্ট", "রেকর্ড", "ব্যক্তি", "সময়"],
            ...data.map((event) => [
              event.action,
              event.entityId ?? "",
              event.actorName ?? "",
              event.createdAt,
            ]),
          ])
        }
      />
      <div className="overflow-x-auto rounded-lg border border-border">
        <Table>
          <TableHeader className="bg-muted/70">
            <TableRow>
              <TableHead>ইভেন্ট</TableHead>
              <TableHead>রেকর্ড</TableHead>
              <TableHead>দায়িত্বপ্রাপ্ত ভূমিকা</TableHead>
              <TableHead>সিদ্ধান্ত</TableHead>
              <TableHead className="text-right">খুলুন</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 && (
              <TableRow>
                <TableCell colSpan={5}>কোনো অডিট ইভেন্ট পাওয়া যায়নি।</TableCell>
              </TableRow>
            )}
            {data.map((row) => {
              const decision = [
                "APPROVED",
                "REJECTED",
                "VERIFIED",
                "SUSPENDED",
                "ACTIVE",
              ].find((value) => row.action.endsWith(`_${value}`))
              const href = eventHref(row)
              return (
                <TableRow key={row.id}>
                  <TableCell className="font-semibold text-primary">
                    {row.action}
                    <p className="font-normal text-xs text-muted-foreground">
                      {formatAdminDate(row.createdAt)}
                    </p>
                  </TableCell>
                  <TableCell>
                    <span title={row.entityId ?? undefined}>
                      {row.entityType} · {row.entityId?.slice(0, 8) ?? "—"}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {row.actorRole ?? "—"}
                    {row.actorName && (
                      <p className="text-xs">{row.actorName}</p>
                    )}
                  </TableCell>
                  <TableCell>
                    {decision ? (
                      <AdminStatusBadge {...statusBadge(decision)} />
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {href && (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`${row.entityType} খুলুন`}
                        render={<Link href={href} />}
                      >
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
      <AdminPagination
        meta={meta}
        changeLimit={(value) => filters.update("limit", value)}
      />
    </div>
  )
}
