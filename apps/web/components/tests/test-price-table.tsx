import Link from "next/link"

import type { TestPriceComparisonRow } from "@arogdisha/contracts"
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

type TestPriceTableProps = {
  readonly rows: readonly TestPriceComparisonRow[]
  readonly testSlug: string
  readonly testName: string
  readonly onResetFilters: () => void
}

export function TestPriceTable({
  rows,
  testSlug,
  testName,
  onResetFilters,
}: TestPriceTableProps) {
  return (
    <section
      aria-labelledby="facility-prices-heading"
      className="py-6 sm:py-10"
    >
      <div className="container space-y-5 sm:space-y-6">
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

        <div className="space-y-3 md:hidden">
          {rows.length > 0 ? (
            rows.map((row) => (
              <article
                key={row.id}
                className="space-y-2.5 rounded-2xl border border-border bg-card p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <h3 className="text-base font-semibold leading-snug text-primary">
                      {row.facilitySlug ? (
                        <Link
                          href={`/clinics/${row.facilitySlug}`}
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
                        freshnessLabel(
                          row.lastVerifiedAt,
                          row.isStale ?? false,
                        ),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <Link
                    className="inline-flex min-h-9 shrink-0 items-center rounded-lg border border-border px-2.5 font-medium text-action hover:bg-muted"
                    href={`/corrections?type=test_price&slug=${encodeURIComponent(row.facilitySlug)}&item=${encodeURIComponent(row.id)}`}
                  >
                    সংশোধন
                  </Link>
                </div>
              </article>
            ))
          ) : (
            <div className="rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
              <p>নির্বাচিত ফিল্টারে কোনো প্রকাশিত মূল্য পাওয়া যায়নি।</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onResetFilters}
                className="mt-3 text-primary"
              >
                সকল প্রতিষ্ঠান দেখুন
              </Button>
            </div>
          )}
        </div>

        <div className="hidden overflow-hidden rounded-xl border border-border bg-card md:block">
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
              {rows.length > 0 ? (
                rows.map((row) => (
                  <TableRow key={row.id} className="border-border">
                    <TableCell className="px-4 py-4 text-base text-foreground sm:text-lg">
                      {row.facilitySlug ? (
                        <Link
                          href={`/clinics/${row.facilitySlug}`}
                          className="rounded-sm hover:text-primary hover:underline"
                        >
                          {row.facilityName}
                        </Link>
                      ) : (
                        row.facilityName
                      )}
                    </TableCell>
                    <TableCell className="px-4 py-4 text-base text-foreground sm:text-lg">
                      {row.testName}
                      {row.method ? ` · ${row.method}` : ""}
                    </TableCell>
                    <TableCell className="px-4 py-4 text-base text-foreground sm:text-lg">
                      {feeLabel(row.priceBdt)}
                      {row.unit ? ` / ${row.unit}` : ""}
                      <Link
                        className="block text-sm text-action underline"
                        href={`/corrections?type=test_price&slug=${encodeURIComponent(row.facilitySlug)}&item=${encodeURIComponent(row.id)}`}
                      >
                        সংশোধন
                      </Link>
                    </TableCell>
                    <TableCell className="px-4 py-4 text-base text-foreground sm:text-lg">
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
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="px-4 py-8 text-center text-base text-muted-foreground"
                  >
                    <p>নির্বাচিত ফিল্টারে কোনো প্রকাশিত মূল্য পাওয়া যায়নি।</p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={onResetFilters}
                      className="mt-3 text-primary"
                    >
                      সকল প্রতিষ্ঠান দেখুন
                    </Button>
                  </TableCell>
                </TableRow>
              )}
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
            render={
              <Link
                href={`/corrections?type=test_price&slug=${encodeURIComponent(testSlug)}&name=${encodeURIComponent(testName)}`}
              />
            }
          >
            তথ্য সম্পাদনা / সংশোধন প্রস্তাব
          </Button>
        </aside>
      </div>
    </section>
  )
}
