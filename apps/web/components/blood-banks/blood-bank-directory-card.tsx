import Image from "next/image"
import Link from "next/link"
import {
  Clock,
  Droplets,
  FileText,
  MapPin,
  Navigation,
  Phone,
} from "lucide-react"
import type { PublicFacilityListItem } from "@arogdisha/contracts"

import { DistanceBadge } from "@/components/shared/distance-badge"
import { LinkButton } from "@/components/shared/link-button"
import { VerifiedMark } from "@/components/shared/verified-mark"
import { publicMediaUrl } from "@/lib/api-configuration"
import { directionsLink } from "@/lib/directions-link"
import { phoneHref } from "@/lib/public-display"

type BloodBankDirectoryCardProps = {
  readonly item: PublicFacilityListItem
}

export function BloodBankDirectoryCard({ item }: BloodBankDirectoryCardProps) {
  const image = publicMediaUrl(item.imageUrl)
  const phone = phoneHref(item.phonePrimary)
  const directions = directionsLink(item)
  const detailHref = `/blood-banks/${encodeURIComponent(item.slug)}`

  return (
    <article className="group relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-xs transition-all hover:border-destructive/40 hover:shadow-md has-[h3_a:focus-visible]:ring-3 has-[h3_a:focus-visible]:ring-ring sm:p-5 md:flex-row md:items-stretch md:gap-5">
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1 bg-transparent transition-colors group-hover:bg-destructive"
      />

      <div className="flex min-w-0 flex-1 items-start gap-4">
        {image ? (
          <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl border border-border bg-muted sm:size-24">
            <Image
              src={image}
              unoptimized
              alt={item.name}
              fill
              sizes="96px"
              className="object-cover"
            />
          </div>
        ) : (
          <div className="flex size-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-destructive/15 via-destructive/10 to-accent text-destructive ring-1 ring-destructive/15 sm:size-24">
            <Droplets className="size-9 sm:size-10" aria-hidden="true" />
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <VerifiedMark status={item.verificationStatus} />
            {item.dghsCode ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                <FileText className="size-3.5 text-action" aria-hidden="true" />
                DGHS: {item.dghsCode}
              </span>
            ) : null}
            <DistanceBadge
              latitude={item.latitude}
              longitude={item.longitude}
            />
          </div>

          <h3 className="text-lg font-bold leading-snug text-primary sm:text-xl">
            <Link
              href={detailHref}
              className="outline-none after:absolute after:inset-0 group-hover:text-destructive"
            >
              {item.name}
            </Link>
          </h3>

          <ul className="space-y-1.5 text-sm text-foreground">
            <li className="flex items-start gap-2">
              <MapPin
                className="mt-0.5 size-4 shrink-0 text-destructive"
                aria-hidden="true"
              />
              <span className="line-clamp-2">
                {item.address ?? item.upazilaName}
              </span>
            </li>
            {item.openingHours ? (
              <li className="flex items-start gap-2">
                <Clock
                  className="mt-0.5 size-4 shrink-0 text-action"
                  aria-hidden="true"
                />
                <span className="line-clamp-2">{item.openingHours}</span>
              </li>
            ) : null}
            {item.phonePrimary ? (
              <li className="flex items-center gap-2 font-medium">
                <Phone
                  className="size-4 shrink-0 text-action"
                  aria-hidden="true"
                />
                <span>{item.phonePrimary}</span>
              </li>
            ) : null}
          </ul>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap gap-2 border-t border-border/70 pt-3 md:w-44 md:flex-col md:justify-center md:border-t-0 md:border-l md:pt-0 md:pl-5">
        {phone ? (
          <LinkButton
            href={phone}
            variant="action"
            size="lg"
            aria-label={`${item.name}: কল করুন`}
            className="relative z-10 flex-1 gap-2 rounded-xl px-3 md:flex-none"
          >
            <Phone className="size-4" aria-hidden="true" />
            কল করুন
          </LinkButton>
        ) : null}
        <LinkButton
          href={detailHref}
          variant="outline"
          size="lg"
          aria-label={`${item.name}: তথ্য দেখুন`}
          className="relative z-10 flex-1 rounded-xl px-3 text-primary md:flex-none"
        >
          তথ্য দেখুন
        </LinkButton>
        {directions ? (
          <LinkButton
            {...directions}
            variant="ghost"
            size="default"
            aria-label={`${item.name}: যাওয়ার পথ`}
            className="relative z-10 w-full gap-1.5 rounded-xl text-sm text-action"
          >
            <Navigation className="size-4" aria-hidden="true" />
            যাওয়ার পথ
          </LinkButton>
        ) : null}
      </div>
    </article>
  )
}
