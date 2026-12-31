"use client"

import { useState } from "react"
import Link from "next/link"
import { Eye, Pencil, Trash2 } from "lucide-react"
import { cn } from "cn"
import type { PaginationMeta } from "@arogdisha/contracts"
import { Button } from "@arogdisha/ui/components/ui/button"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@arogdisha/ui/components/ui/table"

import { AdminEmptyState } from "@/components/shared/admin-empty-state"
import { archiveRecord } from "@/actions/archive.action"
import { AdminArchiveDialog } from "@/components/shared/admin-archive-dialog"
import { AdminPagination } from "@/components/shared/admin-pagination"
import { AdminPhoto } from "@/components/shared/admin-photo"
import { AdminRecordDrawer } from "@/components/shared/admin-record-drawer"
import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { AdminToolbar } from "@/components/shared/admin-toolbar"
import { exportAdminCsv, statusBadge } from "@/lib/admin-display"
import { directoryDisplay } from "@/lib/directory-display"
import { useAdminFilters } from "@/lib/use-admin-filters"
import type { AdminDirectoryEntity } from "@/types/directory.type"

type Props = {
  title: string
  description: string
  notice?: string
  searchPlaceholder: string
  nameColumnLabel: string
  areaColumnLabel: string
  codeColumnLabel: string
  addLabel: string
  addHref: string
  records: AdminDirectoryEntity[]
  meta?: PaginationMeta
  supportsArea?: boolean
  supportsStatus?: boolean
  statusColumnLabel?: string
}

export function AdminDirectoryTableClient({
  title,
  description,
  notice,
  searchPlaceholder,
  nameColumnLabel,
  areaColumnLabel,
  codeColumnLabel,
  addLabel,
  addHref,
  records,
  meta,
  supportsArea = true,
  supportsStatus = true,
  statusColumnLabel = "যাচাই অবস্থা",
}: Props) {
  const filters = useAdminFilters()
  const [active, setActive] = useState<AdminDirectoryEntity | null>(null)
  const [target, setTarget] = useState<AdminDirectoryEntity | null>(null)
  const [feedback, setFeedback] = useState<Awaited<
    ReturnType<typeof archiveRecord>
  > | null>(null)
  const [pending, setPending] = useState(false)
  const section = addHref.replace(/\/new$/, "")

  function href(entity: AdminDirectoryEntity) {
    return `${section}/${"fullName" in entity ? encodeURIComponent(entity.slug) : entity.id}`
  }

  async function archive(reason: string) {
    if (!target || pending) return
    setPending(true)
    const result = await archiveRecord({
      kind: directoryDisplay(target).kind,
      id: target.id,
      reason: reason.trim() || undefined,
    })
    setFeedback(result)
    if (result.status === "success") {
      setTarget(null)
      setActive(null)
    }
    setPending(false)
  }

  const selected = active && directoryDisplay(active)
  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-4 shadow-xs sm:space-y-5 sm:p-6">
      <div className="space-y-1">
        <h2 className="text-lg font-bold text-primary sm:text-xl">{title}</h2>
        <p className="text-sm text-muted-foreground sm:text-base">
          {description}
        </p>
        {notice ? (
          <p className="text-xs font-medium text-action sm:text-sm">{notice}</p>
        ) : null}
      </div>

      <AdminToolbar
        searchPlaceholder={searchPlaceholder}
        searchValue={filters.search}
        onSearchChange={filters.setSearch}
        statusValue={filters.params.get("status") ?? "all"}
        onStatusChange={
          supportsStatus
            ? (value) => filters.update("status", value)
            : undefined
        }
        areaValue={filters.params.get("area") ?? "all"}
        onAreaChange={
          supportsArea ? (value) => filters.update("area", value) : undefined
        }
        addLabel={addLabel}
        addHref={addHref}
        onExport={() =>
          exportAdminCsv("directory.csv", [
            [nameColumnLabel, areaColumnLabel, codeColumnLabel, "যাচাই অবস্থা"],
            ...records.map((entity) => {
              const row = directoryDisplay(entity)
              return [
                row.name,
                row.area,
                row.reference,
                statusBadge(row.status).label,
              ]
            }),
          ])
        }
      />

      {feedback?.message && !target ? (
        <FormAlert
          variant={feedback.status === "error" ? "error" : "success"}
          message={feedback.message}
        />
      ) : null}

      {records.length ? null : (
        <AdminEmptyState
          illustration="empty"
          title="এখানে এখনো কিছু নেই"
          description="ফিল্টার বদলে দেখুন, অথবা উপরের বোতাম থেকে নতুন তথ্য যোগ করুন।"
        >
          <Button type="button" variant="outline" onClick={filters.reset}>
            ফিল্টার রিসেট করুন
          </Button>
        </AdminEmptyState>
      )}

      <div className="space-y-2.5 md:hidden">
        {records.map((entity) => {
          const row = directoryDisplay(entity)
          return (
            <article
              key={entity.id}
              className="space-y-3 rounded-xl border border-border bg-background p-3.5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2.5">
                {"photoFileId" in entity ? (
                  <AdminPhoto fileId={entity.photoFileId} />
                ) : null}
                <div className="min-w-0 flex-1 space-y-0.5">
                  <h3 className="truncate text-[15px] font-semibold text-primary">
                    {row.name}
                  </h3>
                  <p className="truncate text-xs text-muted-foreground">
                    {row.area}
                    {row.reference
                      ? ` · ${codeColumnLabel}: ${row.reference}`
                      : ""}
                  </p>
                </div>
                <div className="shrink-0">
                  <AdminStatusBadge {...statusBadge(row.status)} />
                </div>
              </div>

              <div className="flex items-center gap-2 border-t border-border pt-2.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="min-h-10 flex-1 gap-1.5 rounded-lg text-primary"
                  onClick={() => setActive(entity)}
                >
                  <Eye className="size-4" aria-hidden="true" /> দেখুন
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="min-h-10 flex-1 gap-1.5 rounded-lg text-primary"
                  render={<Link href={href(entity)} />}
                >
                  <Pencil className="size-4" aria-hidden="true" /> সম্পাদনা
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`${row.name} আর্কাইভ করুন`}
                  className="size-10 shrink-0 rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => {
                    setFeedback(null)
                    setTarget(entity)
                  }}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </article>
          )
        })}
      </div>

      <div
        className={cn(
          "hidden overflow-x-auto rounded-lg border border-border",
          records.length > 0 && "md:block",
        )}
      >
        <Table>
          <TableHeader className="bg-muted/70">
            <TableRow>
              <TableHead>{nameColumnLabel}</TableHead>
              <TableHead>{areaColumnLabel}</TableHead>
              <TableHead>{codeColumnLabel}</TableHead>
              <TableHead>{statusColumnLabel}</TableHead>
              <TableHead className="text-right">কার্যক্রম</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.map((entity) => {
              const row = directoryDisplay(entity)
              return (
                <TableRow key={entity.id}>
                  <TableCell className="font-semibold text-primary">
                    <div className="flex items-center gap-3">
                      {"photoFileId" in entity ? (
                        <AdminPhoto fileId={entity.photoFileId} />
                      ) : null}
                      <span>{row.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{row.area}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {row.reference}
                  </TableCell>
                  <TableCell>
                    <AdminStatusBadge {...statusBadge(row.status)} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="gap-1 text-primary"
                        onClick={() => setActive(entity)}
                      >
                        <Eye className="size-3.5" aria-hidden="true" /> দেখুন
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1 text-primary"
                        render={<Link href={href(entity)} />}
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />{" "}
                        সম্পাদনা
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={`${row.name} আর্কাইভ করুন`}
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => {
                          setFeedback(null)
                          setTarget(entity)
                        }}
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      {meta && (
        <AdminPagination
          meta={meta}
          changeLimit={(value) => filters.update("limit", value)}
        />
      )}

      <AdminRecordDrawer
        record={
          active && selected
            ? {
                id: active.id,
                title: selected.name,
                subtitle: selected.area,
                status: statusBadge(selected.status).status,
                statusLabel: statusBadge(selected.status).label,
                editHref: href(active),
                fields: [
                  { label: nameColumnLabel, value: selected.name },
                  { label: areaColumnLabel, value: selected.area },
                  { label: codeColumnLabel, value: selected.reference },
                  {
                    label: "যাচাই অবস্থা",
                    value: statusBadge(selected.status).label,
                  },
                ],
              }
            : null
        }
        open={active !== null}
        onOpenChange={(open) => {
          if (!open) setActive(null)
        }}
        onRequestArchive={() => {
          setFeedback(null)
          setTarget(active)
        }}
      />

      <AdminArchiveDialog
        open={target !== null}
        targetName={target ? directoryDisplay(target).name : null}
        onOpenChange={(open) => {
          if (!open && !pending) setTarget(null)
        }}
        onConfirm={archive}
        pending={pending}
        error={
          target && feedback?.status === "error"
            ? (feedback.errors?.reason ?? feedback.message)
            : undefined
        }
      />
    </div>
  )
}
