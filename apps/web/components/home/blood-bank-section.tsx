import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Droplets } from "lucide-react"

import type { PublicFacilityListItem } from "@arogdisha/contracts"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

export function BloodBankSection({
  banks,
}: {
  banks: PublicFacilityListItem[]
}) {
  return (
    <section
      aria-labelledby="blood-bank-heading"
      className="bg-background py-12 md:py-[56px]"
    >
      <div className="container space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-2">
            <h2
              id="blood-bank-heading"
              className="text-2xl font-bold text-primary sm:text-3xl"
            >
              ব্লাড ব্যাংক খুঁজুন
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              রক্ত পরিসঞ্চালন কেন্দ্রের ঠিকানা, যোগাযোগ, সেবা ও প্রকাশিত পরীক্ষার ফি
              খুঁজুন।
            </p>
          </div>

          <LinkButton href="/blood-banks" variant="outline" size="lg">
            সব ব্লাড ব্যাংক দেখুন
          </LinkButton>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col justify-between gap-4 rounded-xl border border-border bg-destructive/5 p-4 sm:rounded-2xl sm:p-6 lg:col-span-4">
            <div className="space-y-3">
              <span className="flex size-12 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
                <Droplets className="size-6" aria-hidden="true" />
              </span>
              <h3 className="text-xl font-semibold text-primary">
                রক্তের প্রয়োজনে সঠিক যোগাযোগ
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                প্রয়োজনীয় রক্তের গ্রুপ, মজুত ও সেবার সময় সরাসরি কেন্দ্রে নিশ্চিত করুন।
              </p>
            </div>
            <div className="relative aspect-[358/150] w-full overflow-hidden rounded-xl border border-border bg-background">
              <Image
                src="/images/home/blood-bank-lab.png"
                alt="রক্ত পরীক্ষাগারের প্রতীকী ছবি"
                fill
                sizes="(max-width: 1024px) 100vw, 358px"
                className="object-cover"
              />
              <span className="absolute right-2 bottom-2 rounded-md bg-background/90 px-2 py-0.5 text-xs font-medium text-muted-foreground backdrop-blur-xs">
                প্রতীকী ছবি
              </span>
            </div>
            <p className="rounded-lg bg-background px-3 py-2 text-xs font-medium text-destructive sm:text-sm">
              রিয়েল-টাইম মজুত দেখানো হয় না।
            </p>
          </div>

          <div className="flex min-w-0 flex-col justify-between rounded-xl border border-border bg-background p-4 sm:rounded-2xl sm:p-6 lg:col-span-8">
            <div className="divide-y divide-border">
              {banks.map((bank) => (
                <div
                  key={bank.id}
                  className="flex flex-col gap-3 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                      <Droplets className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-primary sm:text-lg">
                        {bank.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {bank.upazilaName}
                      </p>
                    </div>
                  </div>
                  <Link
                    href={`/blood-banks/${encodeURIComponent(bank.slug)}`}
                    className="inline-flex items-center gap-1.5 self-start rounded-lg border border-border bg-background px-3.5 py-2 text-sm font-semibold text-primary transition-colors hover:bg-muted sm:self-center"
                  >
                    <span>বিস্তারিত</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              ))}
            </div>
            <p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground sm:text-sm">
              এখানে সরাসরি রক্তের মজুত দেখা যায় না; সংশ্লিষ্ট কেন্দ্রে যোগাযোগ করুন।
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
