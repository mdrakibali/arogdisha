"use client"

import { useMemo, useState } from "react"
import Link from "next/link"

import { ADMIN_REVIEWS } from "@/mocks/admin.mock"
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

export default function AdminReviewsPage() {
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [area, setArea] = useState("all")
  const [exportNotice, setExportNotice] = useState(false)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return ADMIN_REVIEWS.filter((item) => {
      if (q) {
        const match =
          item.title.toLowerCase().includes(q) ||
          item.entityType.toLowerCase().includes(q)
        if (!match) return false
      }
      if (status !== "all" && item.status !== status) return false
      if (area !== "all" && item.areaKey !== area) return false
      return true
    })
  }, [search, status, area])

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          রেটিং ও রিভিউ
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          পাবলিক স্কোরে যুক্ত হওয়ার আগে প্রতিষ্ঠান-ভিত্তিক রিভিউ মডারেশন করুন।
        </p>
      </div>

      <div className="space-y-5 rounded-xl border border-border bg-card p-6">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-primary">রিভিউ মডারেশন</h2>
          <p className="text-sm text-muted-foreground">
            কেবল ডেমো ওয়ার্কফ্লো সারি — এখনো লাইভ রিভিউ যুক্ত হয়নি।
          </p>
        </div>

        <AdminToolbar
          searchPlaceholder="রিভিউ আইডি বা প্রতিষ্ঠান খুঁজুন"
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
            {filtered.length}টি রিভিউ রেকর্ডের ডেমো এক্সপোর্ট প্রস্তুত হয়েছে।
          </p>
        ) : null}

        <div className="overflow-x-auto rounded-lg border border-border">
          <Table>
            <TableHeader className="bg-muted/70">
              <TableRow>
                <TableHead>রিভিউ</TableHead>
                <TableHead>প্রতিষ্ঠানের ধরন</TableHead>
                <TableHead>রেটিং</TableHead>
                <TableHead>অবস্থা</TableHead>
                <TableHead className="text-right">কার্যক্রম</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-semibold text-primary">
                    {item.title}
                  </TableCell>
                  <TableCell>{item.entityType}</TableCell>
                  <TableCell>{item.ratingLabel}</TableCell>
                  <TableCell>
                    <AdminStatusBadge
                      status={item.status}
                      label={item.statusLabel}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-primary"
                      render={<Link href={`/reviews/${item.id}`} />}
                    >
                      খুলুন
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

