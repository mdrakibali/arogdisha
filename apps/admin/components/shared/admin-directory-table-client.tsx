"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Eye, Pencil, Trash2 } from "lucide-react"

import { AdminArchiveDialog } from "@/components/shared/admin-archive-dialog"
import {
  AdminRecordDrawer,
  type AdminDrawerDetail,
} from "@/components/shared/admin-record-drawer"
import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { AdminToolbar } from "@/components/shared/admin-toolbar"
import type { AdminDirectoryRow } from "@/types/admin.type"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@arogdisha/ui/components/ui/table"

type AdminDirectoryTableClientProps = {
  readonly title: string
  readonly description: string
  readonly notice?: string
  readonly searchPlaceholder: string
  readonly nameColumnLabel: string
  readonly areaColumnLabel: string
  readonly codeColumnLabel: string
  readonly addLabel?: string
  readonly addHref?: string
  readonly rows: readonly AdminDirectoryRow[]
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
  rows: initialRows,
}: AdminDirectoryTableClientProps) {
  const [rows, setRows] = useState<readonly AdminDirectoryRow[]>(initialRows)
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [area, setArea] = useState("all")
  const [exportNotice, setExportNotice] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [activeRow, setActiveRow] = useState<AdminDirectoryRow | null>(null)
  const [archiveTarget, setArchiveTarget] = useState<{
    id: string
    name: string
  } | null>(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return rows.filter((row) => {
      if (q) {
        const match =
          row.name.toLowerCase().includes(q) ||
          row.codeOrMeta.toLowerCase().includes(q) ||
          row.area.toLowerCase().includes(q)
        if (!match) return false
      }
      if (status !== "all" && row.status !== status) return false
      if (area !== "all" && row.areaKey !== area) return false
      return true
    })
  }, [rows, search, status, area])

  function toDrawerDetail(row: AdminDirectoryRow): AdminDrawerDetail {
    return {
      id: row.id,
      title: row.name,
      subtitle: `${row.area} · ${codeColumnLabel}`,
      status: row.status,
      statusLabel: row.statusLabel,
      editHref: row.editHref,
      fields: [
        { label: nameColumnLabel, value: row.name },
        { label: areaColumnLabel, value: row.area },
        { label: codeColumnLabel, value: row.codeOrMeta },
        { label: "যাচাই অবস্থা", value: row.statusLabel },
      ],
    }
  }

  function resetFilters() {
    setSearch("")
    setStatus("all")
    setArea("all")
  }

  return (
    <div className="space-y-5 rounded-xl border border-border bg-card p-6">
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-primary">{title}</h2>
        <p className="text-sm text-muted-foreground sm:text-base">
          {description}
        </p>
        {notice ? (
          <p className="text-xs font-medium text-action sm:text-sm">{notice}</p>
        ) : null}
      </div>

      <AdminToolbar
        searchPlaceholder={searchPlaceholder}
        searchValue={search}
        onSearchChange={setSearch}
        statusValue={status}
        onStatusChange={setStatus}
        areaValue={area}
        onAreaChange={setArea}
        addLabel={addLabel}
        addHref={addHref}
        onExport={() => setExportNotice(true)}
      />

      {exportNotice ? (
        <p className="rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-primary">
          {filtered.length}টি রেকর্ডের ডেমো এক্সপোর্ট প্রস্তুত হয়েছে।
        </p>
      ) : null}

      {feedback ? (
        <p
          role="status"
          className="rounded-lg border border-action/30 bg-accent px-3.5 py-2 text-sm font-medium text-primary"
        >
          {feedback}
        </p>
      ) : null}

      <div className="overflow-x-auto rounded-lg border border-border">
        <Table>
          <TableHeader className="bg-muted/70">
            <TableRow>
              <TableHead>{nameColumnLabel}</TableHead>
              <TableHead>{areaColumnLabel}</TableHead>
              <TableHead>{codeColumnLabel}</TableHead>
              <TableHead>যাচাই অবস্থা</TableHead>
              <TableHead className="text-right">কার্যক্রম</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center">
                  <p className="text-sm text-muted-foreground">
                    নির্বাচিত ফিল্টারে কোনো রেকর্ড পাওয়া যায়নি।
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={resetFilters}
                    className="mt-3 text-primary"
                  >
                    ফিল্টার রিসেট করুন
                  </Button>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-semibold text-primary">
                    {row.name}
                  </TableCell>
                  <TableCell>{row.area}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {row.codeOrMeta}
                  </TableCell>
                  <TableCell>
                    <AdminStatusBadge
                      status={row.status}
                      label={row.statusLabel}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="gap-1 text-primary"
                        onClick={() => setActiveRow(row)}
                      >
                        <Eye className="size-3.5" aria-hidden="true" />
                        <span>দেখুন</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1 text-primary"
                        render={<Link href={row.editHref} />}
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                        <span>সম্পাদনা</span>
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={`${row.name} আর্কাইভ করুন`}
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() =>
                          setArchiveTarget({ id: row.id, name: row.name })
                        }
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <p className="text-sm text-muted-foreground">
        মোট {filtered.length}টি রেকর্ড দেখানো হচ্ছে
      </p>

      <AdminRecordDrawer
        record={activeRow ? toDrawerDetail(activeRow) : null}
        open={activeRow !== null}
        onOpenChange={(open) => {
          if (!open) setActiveRow(null)
        }}
        onRequestArchive={(rec) =>
          setArchiveTarget({ id: rec.id, name: rec.title })
        }
      />

      <AdminArchiveDialog
        open={archiveTarget !== null}
        targetName={archiveTarget?.name ?? null}
        onOpenChange={(open) => {
          if (!open) setArchiveTarget(null)
        }}
        onConfirm={(reason) => {
          if (!archiveTarget) return
          setRows((prev) => prev.filter((item) => item.id !== archiveTarget.id))
          setFeedback(
            `"${archiveTarget.name}" আর্কাইভ করা হয়েছে (ডেমো)${reason ? ` — কারণ: ${reason}` : ""}।`,
          )
          setArchiveTarget(null)
        }}
      />
    </div>
  )
}
