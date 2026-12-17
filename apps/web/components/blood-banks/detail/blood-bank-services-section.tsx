import Link from "next/link"

import type { BloodBankServiceFeeItem } from "@/types/blood-bank.type"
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
  readonly services: readonly BloodBankServiceFeeItem[]
  readonly termsAndConditions: readonly string[]
}

export function BloodBankServicesSection({
  services,
  termsAndConditions,
}: BloodBankServicesSectionProps) {
  return (
    <>
      <section aria-labelledby="service-info-heading" className="bg-muted py-10">
        <div className="container space-y-5">
          <div className="space-y-1.5">
            <h2
              id="service-info-heading"
              className="text-2xl font-bold text-primary sm:text-[32px]"
            >
              সেবা সম্পর্কিত তথ্য ও শর্তাবলি
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              রক্তের গ্রুপ, মজুত এবং গ্রহণের প্রয়োজনীয়তা সরাসরি কেন্দ্র থেকে
              নিশ্চিত করুন।
            </p>
          </div>

          <ul className="space-y-2 rounded-xl border border-border bg-card p-5 text-base text-foreground sm:text-lg">
            {termsAndConditions.map((term) => (
              <li key={term} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2 size-2 shrink-0 rounded-full bg-action"
                />
                <span>{term}</span>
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
            className="text-2xl font-bold text-primary sm:text-[34px]"
          >
            সেবা, পরীক্ষা ও প্রকাশিত ফি
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            রক্তের গ্রুপ পরীক্ষা, ক্রস ম্যাচিং, স্ক্রিনিং ও পরিসঞ্চালন সংক্রান্ত
            প্রকাশিত সেবার তথ্য।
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
                {services.length > 0 ? (
                  services.map((service) => (
                    <TableRow key={service.id} className="border-border">
                      <TableCell className="px-3 py-3.5 text-base font-medium text-foreground sm:text-lg">
                        {service.serviceName}
                      </TableCell>
                      <TableCell className="px-3 py-3.5 text-base font-semibold text-primary sm:text-lg">
                        {service.publishedFee}
                      </TableCell>
                      <TableCell className="px-3 py-3.5 text-sm text-muted-foreground sm:text-base">
                        {service.sourceAndVerification}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={3} className="px-5 py-5">
                      <p className="text-lg font-medium text-primary sm:text-[22px]">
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
            className="w-full text-base font-semibold text-primary sm:w-[320px] sm:text-lg"
            render={<Link href="/contribute" />}
          >
            সেবা ও ফি যোগ / সংশোধন
          </Button>
        </div>
      </section>
    </>
  )
}

