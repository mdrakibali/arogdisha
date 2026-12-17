"use client"

import { useMemo, useState } from "react"
import Link from "next/link"

import type { AdminDirectoryRow } from "@/types/admin.type"
import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { AdminToolbar } from "@/components/shared/admin-toolbar"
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
  rows,
}: AdminDirectoryTableClientProps) {
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [area, setArea] = useState("all")
  const [exportNotice, setExportNotice] = useState(false)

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
            {filtered.map((row) => (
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
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-primary"
                    render={<Link href={row.editHref} />}
                  >
                    সম্পাদনা
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <p className="text-sm text-muted-foreground">
        মোট {filtered.length}টি রেকর্ড দেখানো হচ্ছে
      </p>
    </div>
  )
}

