import { unavailable, verificationLabel } from "@/lib/public-display"
import Link from "next/link"
import { Droplets, Star } from "lucide-react"

import type { PublicFacilityListItem } from "@arogdisha/contracts"
import { buildGoogleMapsDirectionsUrl } from "@arogdisha/utils"
import { Button, LinkButton } from "@arogdisha/ui/components/ui/button"

type BloodBankDirectoryCardProps = {
  item: PublicFacilityListItem
}

export function BloodBankDirectoryCard({ item }: BloodBankDirectoryCardProps) {
  const directionsUrl = buildGoogleMapsDirectionsUrl(item.googleMapsUrl)

  return (
    <article className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center">
      <div className="flex size-[68px] shrink-0 items-center justify-center rounded-[10px] bg-accent sm:w-[72px]">
        <Droplets className="size-9 text-action" aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1 space-y-1.5">
        <h3 className="text-xl font-semibold leading-snug text-primary sm:text-2xl">
          {item.name}
        </h3>
        <p className="text-base text-muted-foreground sm:text-lg">
          {item.upazilaName}
        </p>
        <p className="text-base font-medium text-foreground">
          DGHS কোড: {item.dghsCode ?? unavailable}
        </p>
        <p className="flex items-center gap-1.5 text-base font-medium text-muted-foreground">
          <Star className="size-4 shrink-0" aria-hidden="true" />
          <span>{verificationLabel(item.verificationStatus)}</span>
        </p>
      </div>

      <div className="flex shrink-0 flex-col gap-2 sm:w-[180px]">
        <Button
          variant="outline"
          size="lg"
          className="w-full text-sm font-semibold text-primary sm:text-base"
          render={<Link href={`/blood-banks/${item.slug}`} />}
        >
          তথ্য দেখুন
        </Button>
        {directionsUrl ? (
          <LinkButton
            href={directionsUrl}
            variant="outline"
            size="lg"
            target="_blank"
            rel="noreferrer"
            className="w-full text-sm font-semibold text-primary sm:text-base"
          >
            মানচিত্রে খুঁজুন
          </LinkButton>
        ) : null}
      </div>
    </article>
  )
}
