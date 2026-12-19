import { verificationLabel } from "@/lib/public-display"
import Link from "next/link"
import { Pill } from "lucide-react"

import type { PublicFacilityListItem } from "@arogdisha/contracts"
import { buildGoogleMapsDirectionsUrl } from "@arogdisha/utils"
import { Button, LinkButton } from "@arogdisha/ui/components/ui/button"

type PharmacyDirectoryCardProps = {
  item: PublicFacilityListItem
}

export function PharmacyDirectoryCard({ item }: PharmacyDirectoryCardProps) {
  const directionsUrl = buildGoogleMapsDirectionsUrl(item.googleMapsUrl)

  return (
    <article className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center">
      <div className="flex size-[68px] shrink-0 items-center justify-center rounded-[10px] bg-accent sm:w-[72px]">
        <Pill className="size-8 text-action" aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1 space-y-1.5">
        <h3 className="text-xl font-semibold leading-snug text-primary sm:text-2xl">
          {item.name}
        </h3>
        <p className="text-base text-muted-foreground sm:text-lg">
          {item.upazilaName}
        </p>
        <p className="text-base font-medium text-foreground">
          {verificationLabel(item.verificationStatus)}
        </p>
      </div>

      <div className="flex shrink-0 flex-col gap-2 sm:w-[172px]">
        <Button
          variant="outline"
          size="lg"
          className="w-full text-base font-semibold text-primary"
          render={<Link href={`/pharmacies/${item.slug}`} />}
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
            যাওয়ার পথ
          </LinkButton>
        ) : null}
      </div>
    </article>
  )
}
