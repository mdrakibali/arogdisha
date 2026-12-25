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
import {
  auditActionLabel,
  auditEntityLabel,
  auditEventHref,
} from "@/lib/audit-display"
import { useAdminFilters } from "@/lib/use-admin-filters"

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
  const filterOptions = (values: string[], label: (value: string) => string) =>
    [...new Set(values.filter((value) => value !== "all"))].map((value) => ({
      value,
      label: label(value),
    }))
  return (
    <div className="space-y-4 rounded-lg border border-border bg-card p-4 sm:space-y-5 sm:rounded-xl sm:p-6">
      <div className="space-y-1">
        <h2 className="text-lg font-bold text-primary sm:text-xl">
          কার্যক্রমের ইতিহাস
        </h2>
        <p className="text-xs text-muted-foreground sm:text-sm">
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
          ...filterOptions(
            [action, ...data.map(({ action }) => action)],
            (value) =>
              `${auditEntityLabel(data.find((event) => event.action === value)?.entityType ?? "")} ${auditActionLabel(value)}`.trim(),
          ),
        ]}
        onStatusChange={(value) => filters.update("status", value)}
        areaValue={entity}
        areaOptions={[
          { value: "all", label: "সব রেকর্ডের ধরন" },
          ...filterOptions(
            [entity, ...data.map(({ entityType }) => entityType)],
            auditEntityLabel,
          ),
        ]}
        onAreaChange={(value) => filters.update("area", value)}
        onExport={() =>
          exportAdminCsv("audit.csv", [
            ["ইভেন্ট", "রেকর্ড", "ব্যক্তি", "সময়"],
            ...data.map((event) => [
              `${auditEntityLabel(event.entityType)} ${auditActionLabel(event.action)}`,
              event.entityId ?? "",
              event.actorName ?? "",
              event.createdAt,
            ]),
          ])
        }
      />
      <div className="space-y-2.5 md:hidden">
        {data.length === 0 ? (
          <div className="rounded-lg border border-border bg-background p-6 text-center text-sm text-muted-foreground">
            কোনো অডিট ইভেন্ট পাওয়া যায়নি।
          </div>
        ) : (
          data.map((row) => {
            const decision = [
              "APPROVED",
              "REJECTED",
              "VERIFIED",
              "SUSPENDED",
              "ACTIVE",
            ].find((value) => row.action.endsWith(`_${value}`))
            const href = auditEventHref(row)
            return (
              <article
                key={row.id}
                className="space-y-2 rounded-lg border border-border bg-background p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-0.5">
                    <p className="truncate text-sm font-semibold text-primary">
                      {auditEntityLabel(row.entityType)}{" "}
                      {auditActionLabel(row.action)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatAdminDate(row.createdAt)}
                    </p>
                  </div>
                  {decision ? (
                    <AdminStatusBadge {...statusBadge(decision)} />
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border pt-2 text-xs text-muted-foreground">
                  <div className="min-w-0 truncate">
                    <span>
                      {auditEntityLabel(row.entityType)} ·{" "}
                      {row.entityId?.slice(0, 8) ?? "—"}
                    </span>
                    {row.actorName ? <span> · {row.actorName}</span> : null}
                  </div>
                  {href ? (
                    <Button
                      variant="outline"
                      size="sm"
                      className="min-h-9 shrink-0 gap-1 rounded-lg text-xs text-primary"
                      render={<Link href={href} />}
                    >
                      খুলুন
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Button>
                  ) : null}
                </div>
              </article>
            )
          })
        )}
      </div>

      <div className="hidden overflow-x-auto rounded-lg border border-border md:block">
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
              const href = auditEventHref(row)
              return (
                <TableRow key={row.id}>
                  <TableCell className="font-semibold text-primary">
                    {auditEntityLabel(row.entityType)}{" "}
                    {auditActionLabel(row.action)}
                    <p className="font-normal text-xs text-muted-foreground">
                      {formatAdminDate(row.createdAt)}
                    </p>
                  </TableCell>
                  <TableCell>
                    <span title={row.entityId ?? undefined}>
                      {auditEntityLabel(row.entityType)} ·{" "}
                      {row.entityId?.slice(0, 8) ?? "—"}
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
                        aria-label={`${auditEntityLabel(row.entityType)} খুলুন`}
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
