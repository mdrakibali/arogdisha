"use client"

import Link from "next/link"
import { ExternalLink } from "lucide-react"
import { cn } from "cn"

import type { PaginationMeta } from "@arogdisha/contracts"
import type { AdminReviewQueueItemSchema } from "@arogdisha/contracts/validators/community"
import type { z } from "zod"
import { AdminEmptyState } from "@/components/shared/admin-empty-state"
import { AdminPagination } from "@/components/shared/admin-pagination"
import { exportAdminCsv, statusBadge } from "@/lib/admin-display"
import { reviewTarget } from "@/lib/moderation-display"
import { useAdminFilters } from "@/lib/use-admin-filters"
import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { UndoPublication } from "@/components/shared/undo-publication"
import {
  UNATTENDED_FILTER,
  UNATTENDED_OPTION,
} from "@/constants/moderation.constant"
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

const CATEGORY_TABS = [
  { id: "all", label: "সব ধরন" },
  { id: "doctor", label: "ডাক্তার" },
  { id: "clinic_diagnostic", label: "ক্লিনিক" },
  { id: "blood_bank", label: "ব্লাড ব্যাংক" },
] as const

export function ReviewQueue({
  data,
  meta,
}: {
  data: z.output<typeof AdminReviewQueueItemSchema>[]
  meta: PaginationMeta
}) {
  const filters = useAdminFilters()
  const showsUnattended = filters.params.get("status") === UNATTENDED_FILTER
  const category = filters.params.get("category") ?? "all"
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          রেটিং ও রিভিউ
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          প্রতিটি রিভিউ নির্দিষ্ট ডাক্তার, ক্লিনিক বা ব্লাড ব্যাংকের সাথে যুক্ত। ৩ দিন
          কেউ না দেখলে রিভিউ নিজে থেকে প্রকাশ হয়। গালি, অভিযোগ, নম্বর বা লিংক
          থাকলে আপনার অপেক্ষায় থাকে।
        </p>
      </div>

      <div className="space-y-4 rounded-lg border border-border bg-card p-4 sm:space-y-5 sm:rounded-xl sm:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-0.5">
            <h2 className="text-lg font-bold text-primary sm:text-xl">
              রিভিউ কিউ
            </h2>
            <p className="text-xs text-muted-foreground sm:text-sm">
              অনুমোদিত রিভিউ সংশ্লিষ্ট সেবার পাবলিক প্রোফাইলে প্রকাশিত হয়।
            </p>
          </div>

          <div
            role="group"
            aria-label="রিভিউ ক্যাটাগরি ফিল্টার"
            className="flex flex-wrap items-center gap-2 py-0.5"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => filters.update("category", tab.id)}
                  className={cn(
                    "inline-flex min-h-9 shrink-0 items-center rounded-full border px-4 py-1.5 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    active
                      ? "border-action bg-accent font-semibold text-primary"
                      : "border-border bg-background text-muted-foreground hover:border-action/40 hover:text-primary",
                  )}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        <AdminToolbar
          searchPlaceholder="ডাক্তার, ক্লিনিক বা রিভিউ আইডি খুঁজুন"
          searchValue={filters.search}
          onSearchChange={filters.setSearch}
          statusValue={filters.params.get("status") ?? "all"}
          statusOptions={[
            { value: "all", label: "সব অবস্থা" },
            ...["PENDING", "APPROVED", "REJECTED"].map((value) => ({
              value,
              label: statusBadge(value).label,
            })),
            UNATTENDED_OPTION,
          ]}
          onStatusChange={(value) => filters.update("status", value)}
          areaValue={filters.params.get("area") ?? "all"}
          onAreaChange={(value) => filters.update("area", value)}
          onExport={() =>
            exportAdminCsv("reviews.csv", [
              ["আইডি", "লক্ষ্য", "রেটিং", "অবস্থা"],
              ...data.map((item) => [
                item.id,
                reviewTarget(item).name,
                String(item.rating),
                statusBadge(item.status).label,
              ]),
            ])
          }
        />

        {data.length ? null : (
          <AdminEmptyState
            illustration="done"
            title="কোনো রিভিউ অপেক্ষায় নেই"
            description="নতুন রিভিউ এলে এখানে দেখা যাবে।"
          />
        )}

        <div className="space-y-2.5 md:hidden">
          {data.map((item) => {
            const target = reviewTarget(item)
            return (
              <article
                key={item.id}
                className="space-y-2.5 rounded-lg border border-border bg-background p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-0.5">
                    <p className="truncate text-sm font-semibold text-primary">
                      {item.authorName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {target.name} · {target.title}
                    </p>
                  </div>
                  <AdminStatusBadge {...statusBadge(item.status)} />
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5">
                  <span className="text-xs font-semibold text-primary">
                    রেটিং: {item.rating} / ৫
                  </span>
                  {showsUnattended ? (
                    <UndoPublication
                      kind="review"
                      id={item.id}
                      updatedAt={item.updatedAt}
                    />
                  ) : null}
                  <Button
                    variant="outline"
                    size="sm"
                    className="min-h-9 rounded-lg text-xs text-primary"
                    render={<Link href={`/reviews/${item.id}`} />}
                  >
                    পর্যালোচনা করুন
                  </Button>
                </div>
              </article>
            )
          })}
        </div>

        <div
          className={cn(
            "hidden overflow-x-auto rounded-lg border border-border",
            data.length > 0 && "md:block",
          )}
        >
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
              {data.map((item) => {
                const target = reviewTarget(item)
                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-semibold text-primary">
                      {item.authorName}
                    </TableCell>
                    <TableCell>
                      {target.url ? (
                        <Link
                          href={target.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-action underline-offset-4 hover:underline"
                        >
                          <span>{target.name}</span>
                          <ExternalLink
                            className="size-3.5"
                            aria-hidden="true"
                          />
                        </Link>
                      ) : (
                        target.name
                      )}
                    </TableCell>
                    <TableCell>{target.title}</TableCell>
                    <TableCell>{item.rating}</TableCell>
                    <TableCell>
                      <AdminStatusBadge {...statusBadge(item.status)} />
                    </TableCell>
                    <TableCell className="space-x-2 text-right">
                      {showsUnattended ? (
                        <UndoPublication
                          kind="review"
                          id={item.id}
                          updatedAt={item.updatedAt}
                        />
                      ) : null}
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
    </div>
  )
}
