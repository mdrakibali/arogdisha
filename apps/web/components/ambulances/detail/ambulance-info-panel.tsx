import { LinkButton } from "@/components/shared/link-button"
import { feeLabel, phoneHref, unavailable } from "@/lib/public-display"
import Link from "next/link"

import type { AmbulanceSummary } from "@arogdisha/contracts"
import { Button } from "@arogdisha/ui/components/ui/button"

type AmbulanceInfoPanelProps = {
  profile: AmbulanceSummary
}

export function AmbulanceInfoPanel({ profile }: AmbulanceInfoPanelProps) {
  const phone = phoneHref(profile.phonePrimary)
  return (
    <>
      <section aria-labelledby="ambulance-info-heading" className="py-10">
        <div className="container grid items-start gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-border bg-card p-6 lg:col-span-7">
            <h2
              id="ambulance-info-heading"
              className="pb-4 text-2xl font-bold text-primary sm:text-3xl"
            >
              প্রতিষ্ঠানের তথ্য
            </h2>

            <dl className="divide-y divide-border border-t border-border">
              <div className="space-y-1.5 py-4">
                <dt className="text-sm font-medium text-muted-foreground sm:text-base">
                  সেবাদাতার নাম
                </dt>
                <dd className="text-base font-semibold leading-snug text-primary sm:text-lg">
                  {profile.name}
                </dd>
              </div>

              <div className="space-y-1.5 py-4">
                <dt className="text-sm font-medium text-muted-foreground sm:text-base">
                  সেবার এলাকা
                </dt>
                <dd className="text-base font-semibold leading-snug text-primary sm:text-lg">
                  {profile.coverageArea ?? unavailable}
                </dd>
              </div>

              <div className="space-y-1.5 py-4">
                <dt className="text-sm font-medium text-muted-foreground sm:text-base">
                  যোগাযোগ
                </dt>
                <dd className="text-base font-semibold leading-snug text-primary sm:text-lg">
                  {phone ? (
                    <Link
                      href={phone}
                      className="underline-offset-4 hover:underline"
                    >
                      {profile.phonePrimary ?? unavailable}
                    </Link>
                  ) : (
                    (profile.phonePrimary ?? unavailable)
                  )}
                </dd>
              </div>

              <div className="space-y-1.5 py-4">
                <dt className="text-sm font-medium text-muted-foreground sm:text-base">
                  গাড়ির ধরন
                </dt>
                <dd className="text-base font-semibold leading-snug text-primary sm:text-lg">
                  {profile.vehicleType ?? unavailable}
                </dd>
              </div>

              <div className="space-y-1.5 py-4">
                <dt className="text-sm font-medium text-muted-foreground sm:text-base">
                  প্রকাশিত ভাড়া
                </dt>
                <dd className="text-base font-semibold leading-snug text-primary sm:text-lg">
                  {feeLabel(profile.publishedFareBdt)}
                </dd>
              </div>
            </dl>
          </div>

          <aside
            aria-labelledby="ambulance-contact-heading"
            className="space-y-3 rounded-xl border border-border bg-card p-5 lg:col-span-5"
          >
            <h2
              id="ambulance-contact-heading"
              className="text-xl font-semibold text-primary sm:text-2xl"
            >
              যোগাযোগ ও অবস্থান
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              সেবা গ্রহণের আগে সরাসরি যোগাযোগ করে নিশ্চিত করুন।
            </p>
            <div className="flex flex-col gap-2.5 pt-1">
              {phone ? (
                <LinkButton
                  href={phone}
                  variant="action"
                  size="lg"
                  className="w-full text-sm font-semibold sm:w-[220px] sm:text-base"
                >
                  ফোন করুন
                </LinkButton>
              ) : null}
              <Button
                variant="outline"
                size="lg"
                className="w-full text-sm font-semibold text-primary sm:w-[220px] sm:text-base"
                render={
                  <Link
                    href={`/corrections?type=ambulance&slug=${encodeURIComponent(profile.slug)}&name=${encodeURIComponent(profile.name)}`}
                  />
                }
              >
                তথ্য সংশোধন
              </Button>
            </div>
          </aside>
        </div>
      </section>

      <section
        aria-labelledby="ambulance-service-note-heading"
        className="bg-muted py-10"
      >
        <div className="container space-y-4">
          <div className="space-y-1.5">
            <h2
              id="ambulance-service-note-heading"
              className="text-2xl font-bold text-primary sm:text-3xl"
            >
              সেবা সম্পর্কিত তথ্য
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              অ্যাম্বুলেন্সের প্রাপ্যতা, ভাড়া ও সুবিধা ফোনে নিশ্চিত করুন। জরুরি পরিস্থিতিতে
              ৯৯৯।
            </p>
          </div>
          <p className="text-base text-muted-foreground sm:text-lg">
            যাচাই না হওয়া তথ্যকে বর্তমান প্রাপ্যতা হিসেবে দেখানো হয় না।
          </p>
        </div>
      </section>
    </>
  )
}
