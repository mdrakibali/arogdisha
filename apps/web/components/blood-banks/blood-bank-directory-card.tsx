import Link from "next/link"
import { Droplets, ExternalLink, MapPin } from "lucide-react"

import type { PublicFacilityListItem } from "@arogdisha/contracts"
import { DistanceBadge } from "@/components/shared/distance-badge"
import { VerificationIcon } from "@/components/shared/verification-icon"
import { buildGoogleMapsDirectionsUrl } from "@arogdisha/utils"
import { unavailable, verificationLabel } from "@/lib/public-display"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button, LinkButton } from "@arogdisha/ui/components/ui/button"

type BloodBankDirectoryCardProps = {
  item: PublicFacilityListItem
}

export function BloodBankDirectoryCard({ item }: BloodBankDirectoryCardProps) {
  const directionsUrl = buildGoogleMapsDirectionsUrl(item.googleMapsUrl)
  const detailHref = `/blood-banks/${item.slug}`

  return (
    <article className="flex flex-col gap-3.5 rounded-lg border border-border bg-background p-4 transition-colors hover:border-action/40 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
      <div className="flex items-start gap-3.5 sm:contents">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-border bg-accent text-action sm:size-16">
          <Droplets className="size-6 sm:size-8" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <Badge
            variant="secondary"
            className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium"
          >
            <VerificationIcon status={item.verificationStatus} />
            {verificationLabel(item.verificationStatus)}
          </Badge>

          <h3 className="text-base font-semibold leading-snug text-primary sm:text-xl">
            <Link
              href={detailHref}
              className="hover:text-action hover:underline"
            >
              {item.name}
            </Link>
          </h3>

          <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
            <MapPin
              className="size-3.5 shrink-0 text-action"
              aria-hidden="true"
            />
            <span>{item.upazilaName}</span>
            <DistanceBadge
              latitude={item.latitude}
              longitude={item.longitude}
            />
          </p>

          <p className="text-xs text-foreground sm:text-sm">
            DGHS কোড: {item.dghsCode ?? unavailable}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 gap-2 border-t border-border pt-3 sm:w-44 sm:flex-col sm:border-t-0 sm:pt-0">
        <Button
          variant="outline"
          size="default"
          className="min-h-10 flex-1 rounded-lg text-sm font-semibold text-primary sm:w-full sm:flex-none"
          render={<Link href={detailHref} />}
        >
          তথ্য দেখুন
        </Button>
        {directionsUrl ? (
          <LinkButton
            href={directionsUrl}
            variant="ghost"
            size="default"
            target="_blank"
            rel="noreferrer"
            className="min-h-10 flex-1 gap-1.5 rounded-lg text-sm text-action sm:w-full sm:flex-none"
          >
            <span>মানচিত্র</span>
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </LinkButton>
        ) : null}
      </div>
    </article>
  )
}
