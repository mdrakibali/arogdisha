import Link from "next/link"
import type { HospitalFeeItem } from "@arogdisha/contracts"
import { feeLabel, freshnessLabel, unavailable } from "@/lib/public-display"
import { LinkButton } from "@arogdisha/ui/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@arogdisha/ui/components/ui/table"

interface HospitalFeesSectionProps {
  fees: HospitalFeeItem[]
}

export function HospitalFeesSection({ fees }: HospitalFeesSectionProps) {
  return (
    <section
      id="fees"
      aria-labelledby="hospital-fees-heading"
      className="scroll-mt-24 bg-background py-9 md:py-12"
    >
      <div className="container space-y-5">
        <div className="space-y-1.5">
          <h2
            id="hospital-fees-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            টিকিট, কাউন্টার ও সেবার ফি
          </h2>
          <p className="text-base text-muted-foreground">
            সরকারি প্রকাশিত মূল্য পাওয়া গেলে উৎসসহ এখানে দেখানো হবে।
          </p>
        </div>

        {!fees.length ? <p>প্রকাশিত ফি পাওয়া যায়নি।</p> : null}
        <div className="space-y-3 md:hidden">
          {fees.map((row) => (
            <article
              key={row.id}
              className="space-y-2 rounded-xl border border-border bg-background p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-semibold text-primary">
                  <Link
                    href={`/corrections?type=hospital_fee&item=${encodeURIComponent(row.id)}`}
                    className="text-action underline"
                  >
                    {row.serviceName}
                  </Link>
                </h3>
                <span className="shrink-0 text-sm font-bold text-action">
                  {feeLabel(row.feeBdt)}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                কাউন্টার: {row.counterLocation ?? unavailable}
              </p>
              <p className="text-xs font-medium text-foreground">
                অবস্থা:{" "}
                {[
                  row.sourceName,
                  freshnessLabel(row.lastVerifiedAt, row.isStale),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </article>
          ))}
        </div>

        <div className="hidden overflow-hidden rounded-xl border border-border bg-background md:block">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow className="hover:bg-muted">
                <TableHead className="px-4 py-3.5 text-base font-semibold text-primary">
                  সেবা
                </TableHead>
                <TableHead className="px-4 py-3.5 text-base font-semibold text-primary">
                  প্রকাশিত ফি
                </TableHead>
                <TableHead className="px-4 py-3.5 text-base font-semibold text-primary">
                  কাউন্টার / অবস্থান
                </TableHead>
                <TableHead className="px-4 py-3.5 text-base font-semibold text-primary">
                  তথ্যের অবস্থা
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fees.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="px-4 py-4 text-sm text-foreground sm:text-base">
                    <Link
                      href={`/corrections?type=hospital_fee&item=${encodeURIComponent(row.id)}`}
                      className="text-action underline"
                    >
                      {row.serviceName}
                    </Link>
                  </TableCell>
                  <TableCell className="px-4 py-4 text-sm text-foreground sm:text-base">
                    {feeLabel(row.feeBdt)}
                  </TableCell>
                  <TableCell className="px-4 py-4 text-sm text-foreground sm:text-base">
                    {row.counterLocation ?? unavailable}
                  </TableCell>
                  <TableCell className="px-4 py-4 text-sm text-foreground sm:text-base">
                    {[
                      row.sourceName,
                      freshnessLabel(row.lastVerifiedAt, row.isStale),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <p className="text-sm font-medium text-muted-foreground sm:text-base">
          তথ্য নেই মানে বিনামূল্যে নয়। কোনো অপ্রকাশিত মূল্যকে সরকারি ফি হিসেবে দেখানো
          হবে না।
        </p>

        <div>
          <LinkButton href="/test-prices" variant="outline" size="lg">
            পরীক্ষার মূল্য তুলনা
          </LinkButton>
        </div>
      </div>
    </section>
  )
}
