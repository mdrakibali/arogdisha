import { unavailable } from "@/lib/public-display"
import Link from "next/link"

import type { PublicFacilityDetail } from "@arogdisha/contracts"
import { buildGoogleMapsDirectionsUrl } from "@arogdisha/utils"
import { Button, LinkButton } from "@arogdisha/ui/components/ui/button"

type BloodBankInfoPanelProps = {
  profile: PublicFacilityDetail
}

export function BloodBankInfoPanel({ profile }: BloodBankInfoPanelProps) {
  const directionsUrl = buildGoogleMapsDirectionsUrl(
    profile.location?.googleMapsUrl,
  )
  const infoRows = [
    { label: "প্রতিষ্ঠানের নাম", value: profile.name },
    { label: "ঠিকানা", value: profile.location?.address ?? unavailable },
    {
      label: "যোগাযোগ",
      value:
        [profile.phonePrimary, profile.phoneSecondary]
          .filter(Boolean)
          .join(" · ") || unavailable,
    },
    { label: "সেবার সময়", value: profile.openingHours ?? unavailable },
    {
      label: "নিবন্ধন",
      value: profile.licenseNo ?? profile.dghsCode ?? unavailable,
    },
  ] as const

  return (
    <section aria-labelledby="facility-info-heading" className="py-10">
      <div className="container grid items-start gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-border bg-card p-6 lg:col-span-7">
          <h2
            id="facility-info-heading"
            className="pb-4 text-2xl font-bold text-primary sm:text-3xl"
          >
            প্রতিষ্ঠানের তথ্য
          </h2>

          <dl className="divide-y divide-border border-t border-border">
            {infoRows.map((row) => (
              <div key={row.label} className="space-y-1.5 py-4">
                <dt className="text-sm font-medium text-muted-foreground sm:text-base">
                  {row.label}
                </dt>
                <dd className="text-base font-semibold leading-snug text-primary sm:text-lg">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <aside
          aria-labelledby="contact-location-heading"
          className="space-y-3 rounded-xl border border-border bg-card p-5 lg:col-span-5"
        >
          <h2
            id="contact-location-heading"
            className="text-xl font-semibold text-primary sm:text-2xl"
          >
            যোগাযোগ ও অবস্থান
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            সেবা গ্রহণের আগে সরাসরি যোগাযোগ করে নিশ্চিত করুন।
          </p>
          <div className="flex flex-col gap-2.5 pt-1">
            {directionsUrl ? (
              <LinkButton
                href={directionsUrl}
                variant="outline"
                size="lg"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full text-sm font-semibold text-primary sm:w-[220px] sm:text-base"
              >
                ব্লাড ব্যাংক খুঁজুন
              </LinkButton>
            ) : null}
            <Button
              variant="outline"
              size="lg"
              className="w-full text-sm font-semibold text-primary sm:w-[220px] sm:text-base"
              render={
                <Link
                  href={`/corrections?type=blood-bank&slug=${encodeURIComponent(profile.slug)}&name=${encodeURIComponent(profile.name)}`}
                />
              }
            >
              তথ্য সম্পাদনা / সংশোধন প্রস্তাব
            </Button>
          </div>
        </aside>
      </div>
    </section>
  )
}
