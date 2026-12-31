import { Droplets, HeartHandshake } from "lucide-react"
import type { PublicBloodDonor } from "@arogdisha/contracts"

import { DonorCard } from "@/components/blood-donation/donor-card"
import { LinkButton } from "@/components/shared/link-button"

export function BloodDonorsSection({
  donors,
}: {
  readonly donors: readonly PublicBloodDonor[]
}) {
  if (!donors.length) return null
  return (
    <section
      data-tour="blood-donors"
      aria-labelledby="home-blood-donors-heading"
      className="bg-muted/60 py-10 sm:py-14"
    >
      <div className="container space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive sm:text-sm">
              <Droplets className="size-4" aria-hidden="true" />
              স্বেচ্ছায় রক্তদান • সম্পূর্ণ ফ্রি
            </p>
            <h2
              id="home-blood-donors-heading"
              className="text-2xl font-bold text-primary sm:text-3xl"
            >
              ঠাকুরগাঁওয়ের রক্তদাতাগণ
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              রক্তের গ্রুপ দেখে সরাসরি কল করুন। রক্ত কেনাবেচা সম্পূর্ণ নিষিদ্ধ।
            </p>
          </div>
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <LinkButton
              href="/blood-donation/join"
              variant="action"
              size="lg"
              className="flex-1 sm:flex-none"
            >
              <HeartHandshake className="size-4" aria-hidden="true" />
              রক্তদাতা হোন
            </LinkButton>
            <LinkButton
              href="/blood-donation"
              variant="outline"
              size="lg"
              className="flex-1 sm:flex-none"
            >
              সব রক্তদাতা
            </LinkButton>
          </div>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {donors.map((donor) => (
            <DonorCard key={donor.id} donor={donor} />
          ))}
        </ul>
      </div>
    </section>
  )
}
