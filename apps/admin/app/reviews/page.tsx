"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ExternalLink } from "lucide-react"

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
import { cn } from "cn"

const CATEGORY_TABS = [
  { id: "all", label: "সব ধরন" },
  { id: "doctor", label: "ডাক্তার" },
  { id: "clinic", label: "ক্লিনিক" },
  { id: "blood-bank", label: "ব্লাড ব্যাংক" },
] as const

export default function AdminReviewsPage() {
  const [category, setCategory] = useState("all")
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [area, setArea] = useState("all")
  const [exportNotice, setExportNotice] = useState(false)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return ADMIN_REVIEWS.filter((item) => {
      if (category !== "all" && item.entityCategory !== category) return false
      if (q) {
        const match =
          item.title.toLowerCase().includes(q) ||
          item.targetName.toLowerCase().includes(q) ||
          item.entityType.toLowerCase().includes(q)
        if (!match) return false
      }
      if (status !== "all" && item.status !== status) return false
      if (area !== "all" && item.areaKey !== area) return false
      return true
    })
  }, [category, search, status, area])

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          রেটিং ও রিভিউ
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          প্রতিটি রিভিউ নির্দিষ্ট ডাক্তার, ক্লিনিক বা ব্লাড ব্যাংকের সাথে যুক্ত;
          অনুমোদনের পরই সংশ্লিষ্ট পাবলিক প্রোফাইলের রেটিংয়ে যুক্ত হয়।
        </p>
      </div>

      <div className="space-y-5 rounded-xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-primary">
              প্রতিষ্ঠান ও ডাক্তারভিত্তিক রিভিউ কিউ
            </h2>
            <p className="text-sm text-muted-foreground">
              অভিযোগসমূহ আলাদাভাবে &quot;অভিযোগ ও রিপোর্ট&quot; বিভাগে পর্যালোচনা করা
              হয়, রেটিংয়ে যুক্ত হয় না।
            </p>
          </div>

          <div role="tablist" className="flex flex-wrap gap-1.5">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={category === tab.id}
                onClick={() => setCategory(tab.id)}
                className={cn(
                  "cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                  category === tab.id
                    ? "bg-accent font-semibold text-primary"
                    : "bg-muted text-muted-foreground hover:text-primary",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <AdminToolbar
          searchPlaceholder="ডাক্তার, ক্লিনিক বা রিভিউ আইডি খুঁজুন"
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
                <TableHead>নির্দিষ্ট ডাক্তার / প্রতিষ্ঠান</TableHead>
                <TableHead>ধরন</TableHead>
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
                  <TableCell>
                    <Link
                      href={item.targetWebUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-action underline-offset-4 hover:underline"
                    >
                      <span>{item.targetName}</span>
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                    </Link>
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
                      পর্যালোচনা করুন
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
