"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { ADMIN_AUDIT_LOGS } from "@/mocks/admin.mock"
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

export default function AdminAuditLogPage() {
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [area, setArea] = useState("all")
  const [exportNotice, setExportNotice] = useState(false)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return ADMIN_AUDIT_LOGS.filter((row) => {
      if (q) {
        const match =
          row.eventLabel.toLowerCase().includes(q) ||
          row.recordCode.toLowerCase().includes(q) ||
          row.actorRole.toLowerCase().includes(q)
        if (!match) return false
      }
      if (status !== "all" && row.status !== status) return false
      if (area !== "all" && row.areaKey !== area) return false
      return true
    })
  }, [search, status, area])

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          অডিট লগ
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          অনুমোদিত কর্মীদের দ্বারা রেকর্ড পরিবর্তন ও মডারেশন সিদ্ধান্তের ইতিহাস
          দেখুন।
        </p>
      </div>

      <div className="space-y-5 rounded-xl border border-border bg-card p-6">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-primary">কার্যক্রমের ইতিহাস</h2>
          <p className="text-sm text-muted-foreground">
            প্রদর্শনী ওয়ার্কফ্লো এন্ট্রি; অপারেশনাল ইভেন্ট এখনো সংযুক্ত নয়।
          </p>
        </div>

        <AdminToolbar
          searchPlaceholder="প্রতিষ্ঠান, ভূমিকা বা ইভেন্ট খুঁজুন"
          searchValue={search}
          onSearchChange={setSearch}
          statusValue={status}
          onStatusChange={setStatus}
          areaValue={area}
          onAreaChange={setArea}
          onExport={() => setExportNotice(true)}
        />

        {exportNotice ? (
          <p className="rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-primary">
            {filtered.length}টি অডিট লগের ডেমো এক্সপোর্ট প্রস্তুত হয়েছে।
          </p>
        ) : null}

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
              {filtered.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-semibold text-primary">
                    {row.eventLabel}
                  </TableCell>
                  <TableCell>{row.recordCode}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {row.actorRole}
                  </TableCell>
                  <TableCell>
                    <AdminStatusBadge
                      status={row.status}
                      label={row.statusLabel}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`${row.recordCode} খুলুন`}
                      render={<Link href={row.href} />}
                    >
                      <ArrowUpRight className="size-4" aria-hidden="true" />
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
    </div>
  )
}

