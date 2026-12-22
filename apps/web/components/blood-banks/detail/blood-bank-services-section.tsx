import Link from "next/link"

import type {
  BloodBankServiceFeeItem,
  FacilityServiceItem,
} from "@arogdisha/contracts"
import { feeLabel, freshnessLabel } from "@/lib/public-display"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@arogdisha/ui/components/ui/table"

type BloodBankServicesSectionProps = {
  slug: string
  fees: BloodBankServiceFeeItem[]
  services: FacilityServiceItem[]
}

export function BloodBankServicesSection({
  services,
  slug,
  fees,
}: BloodBankServicesSectionProps) {
  return (
    <>
      <section
        aria-labelledby="service-info-heading"
        className="bg-muted py-10"
      >
        <div className="container space-y-5">
          <div className="space-y-1.5">
            <h2
              id="service-info-heading"
              className="text-2xl font-bold text-primary sm:text-3xl"
            >
              সেবা সম্পর্কিত তথ্য ও শর্তাবলি
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              রক্তের গ্রুপ, মজুত এবং গ্রহণের প্রয়োজনীয়তা সরাসরি কেন্দ্র থেকে নিশ্চিত করুন।
            </p>
          </div>

          <ul className="space-y-2 rounded-xl border border-border bg-card p-5 text-base text-foreground sm:text-lg">
            {!services.length ? <li>প্রকাশিত সেবা পাওয়া যায়নি।</li> : null}
            {services.map((term) => (
              <li key={term.id} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2 size-2 shrink-0 rounded-full bg-action"
                />
                <span>{term.label}</span>
              </li>
            ))}
          </ul>

          <p className="text-base text-muted-foreground sm:text-lg">
            যাচাই না হওয়া তথ্যকে বর্তমান প্রাপ্যতা হিসেবে দেখানো হয় না।
          </p>
        </div>
      </section>

      <section aria-labelledby="service-fees-heading" className="py-9">
        <div className="container space-y-4">
          <h2
            id="service-fees-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            সেবা, পরীক্ষা ও প্রকাশিত ফি
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            রক্তের গ্রুপ পরীক্ষা, ক্রস ম্যাচিং, স্ক্রিনিং ও পরিসঞ্চালন সংক্রান্ত প্রকাশিত
            সেবার তথ্য।
          </p>

          <div className="overflow-hidden rounded-xl border border-border bg-card p-4">
            <Table>
              <TableHeader className="bg-muted">
                <TableRow className="border-border hover:bg-muted">
                  <TableHead className="h-auto px-3 py-3 text-base font-semibold text-primary sm:w-[46%]">
                    সেবা / পরীক্ষা
                  </TableHead>
                  <TableHead className="h-auto px-3 py-3 text-base font-semibold text-primary sm:w-[24%]">
                    প্রকাশিত ফি
                  </TableHead>
                  <TableHead className="h-auto px-3 py-3 text-base font-semibold text-primary sm:w-[30%]">
                    উৎস ও যাচাই
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fees.length > 0 ? (
                  fees.map((service) => (
                    <TableRow key={service.id} className="border-border">
                      <TableCell className="px-3 py-3.5 text-base font-medium text-foreground sm:text-lg">
                        <Link
                          className="text-action underline"
                          href={`/corrections?type=blood_bank_service&slug=${encodeURIComponent(slug)}&item=${encodeURIComponent(service.id)}`}
                        >
                          {service.serviceName}
                        </Link>
                      </TableCell>
                      <TableCell className="px-3 py-3.5 text-base font-semibold text-primary sm:text-lg">
                        {feeLabel(service.serviceFeeBdt)}
                      </TableCell>
                      <TableCell className="px-3 py-3.5 text-sm text-muted-foreground sm:text-base">
                        {[
                          service.sourceName,
                          freshnessLabel(
                            service.lastVerifiedAt,
                            service.isStale,
                          ),
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={3} className="px-5 py-5">
                      <p className="text-lg font-medium text-primary sm:text-xl">
                        এখনো যাচাইকৃত সেবা ও ফি পাওয়া যায়নি
                      </p>
                      <p className="mt-1 text-base text-muted-foreground">
                        সেবা বা ফি সরাসরি কেন্দ্রে নিশ্চিত করুন।
                      </p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <Button
            variant="outline"
            size="lg"
            className="w-full text-sm font-semibold text-primary sm:w-[320px] sm:text-base"
            render={<Link href="/contribute" />}
          >
            সেবা ও ফি যোগ / সংশোধন
          </Button>
        </div>
      </section>
    </>
  )
}
