import type { HospitalProfileData } from "@/types/hospital.type"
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
  readonly hospital: HospitalProfileData
}

export function HospitalFeesSection({ hospital }: HospitalFeesSectionProps) {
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
          <p className="text-base text-muted-foreground sm:text-lg">
            সরকারি প্রকাশিত মূল্য পাওয়া গেলে উৎসসহ এখানে দেখানো হবে।
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-background">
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
              {hospital.feeRows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="px-4 py-4 text-base text-foreground sm:text-lg">
                    {row.service}
                  </TableCell>
                  <TableCell className="px-4 py-4 text-base text-foreground sm:text-lg">
                    {row.publishedFee}
                  </TableCell>
                  <TableCell className="px-4 py-4 text-base text-foreground sm:text-lg">
                    {row.counterLocation}
                  </TableCell>
                  <TableCell className="px-4 py-4 text-base text-foreground sm:text-lg">
                    {row.status}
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
