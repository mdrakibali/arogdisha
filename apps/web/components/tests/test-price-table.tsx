import type { ReactNode } from "react"
import Link from "next/link"
import { cn } from "cn"

import type { TestPriceComparisonRow } from "@arogdisha/contracts"
import { EmptyState } from "@/components/shared/empty-state"
import { LinkButton } from "@/components/shared/link-button"
import {
  feeLabel,
  freshnessLabel,
  verificationLabel,
} from "@/lib/public-display"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@arogdisha/ui/components/ui/table"

function facilityHref(row: TestPriceComparisonRow) {
  const section = row.facilityType === "hospital" ? "hospitals" : "clinics"
  return `/${section}/${encodeURIComponent(row.facilitySlug)}`
}

function correctionHref(row: TestPriceComparisonRow) {
  const query = new URLSearchParams({
    type: "test_price",
    slug: row.facilitySlug,
    item: row.id,
  })
  return `/corrections?${query}`
}

type TestPriceTableProps = {
  readonly rows: readonly TestPriceComparisonRow[]
  readonly filtered: boolean
  readonly areaFilter: ReactNode
  readonly onResetFilters: () => void
}

export function TestPriceTable({
  rows,
  filtered,
  areaFilter,
  onResetFilters,
}: TestPriceTableProps) {
  return (
    <section
      aria-labelledby="facility-prices-heading"
      className="py-6 sm:py-10"
    >
      <div className="container space-y-5 sm:space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h2
              id="facility-prices-heading"
              className="text-xl font-bold leading-tight text-primary sm:text-3xl"
            >
              প্রতিষ্ঠানভিত্তিক মূল্য
            </h2>
            <p className="text-sm text-muted-foreground sm:text-lg">
              মূল্য না পাওয়া গেলে সেটি বিনামূল্যের সেবা বোঝায় না।
            </p>
          </div>
          {rows.length || filtered ? (
            <div className="shrink-0 sm:w-64">{areaFilter}</div>
          ) : null}
        </div>

        {rows.length ? null : (
          <EmptyState
            title="এই পরীক্ষার দাম কোনো প্রতিষ্ঠান এখনো প্রকাশ করেনি"
            description="ক্লিনিকে ফোন করে দাম জেনে নিন। রসিদসহ দাম জানা থাকলে আমাদের জানাতে পারেন।"
          >
            {filtered ? (
              <Button
                type="button"
                variant="outline"
                onClick={onResetFilters}
                className="text-primary"
              >
                সকল প্রতিষ্ঠান দেখুন
              </Button>
            ) : (
              <LinkButton href="/clinics" variant="outline">
                ক্লিনিকের নম্বর দেখুন
              </LinkButton>
            )}
          </EmptyState>
        )}

        <div className="space-y-3 md:hidden">
          {rows.map((row) => (
            <article
              key={row.id}
              className="space-y-2.5 rounded-2xl border border-border bg-card p-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-0.5">
                  <h3 className="text-base font-semibold leading-snug text-primary">
                    {row.facilitySlug ? (
                      <Link
                        href={facilityHref(row)}
                        className="hover:underline"
                      >
                        {row.facilityName}
                      </Link>
                    ) : (
                      row.facilityName
                    )}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {row.testName}
                    {row.method ? ` · ${row.method}` : ""}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-base font-bold text-primary">
                    {feeLabel(row.priceBdt)}
                  </p>
                  {row.unit ? (
                    <p className="text-[11px] text-muted-foreground">
                      / {row.unit}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5 text-xs">
                <div className="min-w-0 text-muted-foreground">
                  <p className="font-medium text-foreground">
                    {verificationLabel(row.verificationStatus)}
                  </p>
                  <p className="truncate">
                    {[
                      row.sourceName,
                      freshnessLabel(row.lastVerifiedAt, row.isStale ?? false),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <Link
                  className="inline-flex min-h-9 shrink-0 items-center rounded-lg border border-border px-2.5 font-medium text-action hover:bg-muted"
                  href={correctionHref(row)}
                >
                  সংশোধন
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div
          className={cn(
            "hidden overflow-hidden rounded-xl border border-border bg-card",
            rows.length > 0 && "md:block",
          )}
        >
          <Table>
            <TableHeader className="bg-muted">
              <TableRow className="border-border hover:bg-muted">
                <TableHead className="h-auto px-4 py-4 text-base font-semibold text-primary sm:w-[420px]">
                  প্রতিষ্ঠান
                </TableHead>
                <TableHead className="h-auto px-4 py-4 text-base font-semibold text-primary sm:w-[220px]">
                  পরীক্ষা
                </TableHead>
                <TableHead className="h-auto px-4 py-4 text-base font-semibold text-primary sm:w-[260px]">
                  প্রকাশিত মূল্য
                </TableHead>
                <TableHead className="h-auto px-4 py-4 text-base font-semibold text-primary">
                  যাচাই
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id} className="border-border">
                  <TableCell className="px-4 py-4 text-base whitespace-normal text-foreground">
                    {row.facilitySlug ? (
                      <Link
                        href={facilityHref(row)}
                        className="rounded-sm hover:text-primary hover:underline"
                      >
                        {row.facilityName}
                      </Link>
                    ) : (
                      row.facilityName
                    )}
                  </TableCell>
                  <TableCell className="px-4 py-4 text-base whitespace-normal text-foreground">
                    {row.testName}
                    {row.method ? ` · ${row.method}` : ""}
                  </TableCell>
                  <TableCell className="px-4 py-4 text-base whitespace-normal text-foreground">
                    {feeLabel(row.priceBdt)}
                    {row.unit ? ` / ${row.unit}` : ""}
                    <Link
                      className="block text-sm text-action underline"
                      href={correctionHref(row)}
                    >
                      সংশোধন
                    </Link>
                  </TableCell>
                  <TableCell className="px-4 py-4 text-base whitespace-normal text-foreground">
                    {verificationLabel(row.verificationStatus)}
                    <p className="text-sm text-muted-foreground">
                      {[
                        row.sourceName,
                        freshnessLabel(
                          row.lastVerifiedAt,
                          row.isStale ?? false,
                        ),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <aside
          aria-labelledby="verify-price-heading"
          className="space-y-2.5 rounded-xl border border-border bg-card p-5"
        >
          <h3
            id="verify-price-heading"
            className="text-xl font-semibold text-primary sm:text-2xl"
          >
            মূল্য যাচাই করুন
          </h3>
          <p className="text-base text-muted-foreground sm:text-lg">
            একই পরীক্ষার পদ্ধতি, সেবা চার্জ ও রিপোর্টের সময় প্রতিষ্ঠান থেকে নিশ্চিত
            করুন।
          </p>
          <Button
            variant="outline"
            size="lg"
            className="w-full text-sm font-semibold text-primary sm:w-[240px] sm:text-base"
            render={<Link href="/corrections?type=test_price" />}
          >
            তথ্য সম্পাদনা / সংশোধন প্রস্তাব
          </Button>
        </aside>
      </div>
    </section>
  )
}
