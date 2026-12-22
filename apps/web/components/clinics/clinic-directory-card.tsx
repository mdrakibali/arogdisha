import { verificationLabel } from "@/lib/public-display"
import { publicMediaUrl } from "@/lib/api-client"
import Image from "next/image"
import Link from "next/link"
import { Building2, MapPin } from "lucide-react"

import type { PublicFacilityListItem } from "@arogdisha/contracts"
import { buildGoogleMapsDirectionsUrl } from "@arogdisha/utils"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button, LinkButton } from "@arogdisha/ui/components/ui/button"

interface ClinicDirectoryCardProps {
  clinic: PublicFacilityListItem
}

export function ClinicDirectoryCard({ clinic }: ClinicDirectoryCardProps) {
  const image = publicMediaUrl(clinic.imageUrl)
  const directionsUrl = buildGoogleMapsDirectionsUrl(clinic.googleMapsUrl)

  return (
    <article className="flex flex-col gap-5 rounded-xl border border-border bg-background p-5 sm:flex-row sm:items-center">
      <div className="relative grid place-items-center aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl border border-border bg-muted sm:h-[150px] sm:w-[200px]">
        {image ? (
          <Image
            src={image}
            unoptimized
            alt={clinic.name}
            fill
            sizes="(max-width: 640px) 100vw, 200px"
            className="object-cover"
          />
        ) : (
          <Building2
            className="size-14 text-muted-foreground"
            aria-hidden="true"
          />
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-1.5">
        <Badge variant="secondary" className="rounded-md px-3 py-1 text-sm">
          {verificationLabel(clinic.verificationStatus)}
        </Badge>
        <h3 className="text-xl font-semibold text-primary sm:text-2xl">
          {clinic.name}
        </h3>
        <p className="flex items-center gap-1.5 text-base text-muted-foreground">
          <MapPin className="size-4 shrink-0 text-action" aria-hidden="true" />
          <span>{clinic.upazilaName}</span>
        </p>
        <p className="text-base text-foreground">
          {clinic.dghsCode
            ? `DGHS রেজিস্ট্রি কোড: ${clinic.dghsCode}`
            : "DGHS রেজিস্ট্রি কোড: প্রকাশিত হয়নি"}
        </p>
        <p className="text-sm text-muted-foreground">{clinic.source}</p>
      </div>

      <div className="flex shrink-0 flex-col gap-2 sm:w-[178px]">
        <Button
          variant="outline"
          size="lg"
          className="w-full text-primary"
          render={<Link href={`/clinics/${encodeURIComponent(clinic.slug)}`} />}
        >
          বিস্তারিত দেখুন
        </Button>
        {directionsUrl ? (
          <LinkButton
            href={directionsUrl}
            variant="outline"
            size="lg"
            className="w-full"
            target="_blank"
            rel="noreferrer"
          >
            মানচিত্রে খুঁজুন
          </LinkButton>
        ) : null}
      </div>
    </article>
  )
}
