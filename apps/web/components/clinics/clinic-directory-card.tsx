import Image from "next/image"
import Link from "next/link"
import {
  Clock,
  FileText,
  MapPin,
  Navigation,
  Phone,
  ReceiptText,
  Stethoscope,
} from "lucide-react"
import type { PublicFacilityListItem } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"

import { DistanceBadge } from "@/components/shared/distance-badge"
import { Illustration } from "@/components/shared/illustration"
import { LinkButton } from "@/components/shared/link-button"
import { VerifiedMark } from "@/components/shared/verified-mark"
import { publicMediaUrl } from "@/lib/api-configuration"
import { directionsLink } from "@/lib/directions-link"
import { phoneHref } from "@/lib/public-display"

interface ClinicDirectoryCardProps {
  readonly clinic: PublicFacilityListItem
}

export function ClinicDirectoryCard({ clinic }: ClinicDirectoryCardProps) {
  const image = publicMediaUrl(clinic.imageUrl)
  const phone = phoneHref(clinic.phonePrimary)
  const directions = directionsLink(clinic)
  const detailHref = `/clinics/${encodeURIComponent(clinic.slug)}`

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all hover:border-action/50 hover:shadow-md has-[h3_a:focus-visible]:ring-3 has-[h3_a:focus-visible]:ring-ring md:flex-row">
      <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden bg-accent md:aspect-auto md:w-56 lg:w-64">
        {image ? (
          <Image
            src={image}
            unoptimized
            alt={clinic.name}
            fill
            sizes="(max-width: 768px) 100vw, 256px"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <Illustration
            name="place-clinic"
            className="size-full object-cover object-bottom"
          />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-stretch lg:gap-5">
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <VerifiedMark status={clinic.verificationStatus} />
            {clinic.dghsCode ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                <FileText className="size-3.5 text-action" aria-hidden="true" />
                DGHS: {clinic.dghsCode}
              </span>
            ) : null}
            <DistanceBadge
              latitude={clinic.latitude}
              longitude={clinic.longitude}
            />
          </div>

          <h3 className="text-lg font-bold leading-snug text-primary sm:text-xl">
            <Link
              href={detailHref}
              className="outline-none after:absolute after:inset-0 group-hover:text-action"
            >
              {clinic.name}
            </Link>
          </h3>

          <ul className="space-y-1.5 text-sm text-foreground">
            <li className="flex items-start gap-2">
              <MapPin
                className="mt-0.5 size-4 shrink-0 text-action"
                aria-hidden="true"
              />
              <span className="line-clamp-2">
                {clinic.address ?? clinic.upazilaName}
              </span>
            </li>
            {clinic.openingHours ? (
              <li className="flex items-start gap-2">
                <Clock
                  className="mt-0.5 size-4 shrink-0 text-action"
                  aria-hidden="true"
                />
                <span className="line-clamp-2">{clinic.openingHours}</span>
              </li>
            ) : null}
            {clinic.phonePrimary ? (
              <li className="flex items-center gap-2 font-medium">
                <Phone
                  className="size-4 shrink-0 text-action"
                  aria-hidden="true"
                />
                <span>{clinic.phonePrimary}</span>
              </li>
            ) : null}
          </ul>

          {clinic.doctorCount || clinic.testCount ? (
            <ul className="flex flex-wrap gap-2 pt-0.5 text-xs font-semibold text-primary sm:text-sm">
              {clinic.doctorCount ? (
                <li className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-2.5 py-1">
                  <Stethoscope
                    className="size-4 text-action"
                    aria-hidden="true"
                  />
                  {toBengaliNumber(clinic.doctorCount)} জন ডাক্তার
                </li>
              ) : null}
              {clinic.testCount ? (
                <li className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-2.5 py-1">
                  <ReceiptText
                    className="size-4 text-action"
                    aria-hidden="true"
                  />
                  {toBengaliNumber(clinic.testCount)}টি টেস্টের দাম
                </li>
              ) : null}
            </ul>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-wrap gap-2 border-t border-border/70 pt-3 lg:w-44 lg:flex-col lg:justify-center lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
          {phone ? (
            <LinkButton
              href={phone}
              variant="action"
              size="lg"
              aria-label={`${clinic.name}: কল করুন`}
              className="relative z-10 flex-1 gap-2 rounded-xl px-3 lg:flex-none"
            >
              <Phone className="size-4" aria-hidden="true" />
              কল করুন
            </LinkButton>
          ) : null}
          <LinkButton
            href={detailHref}
            variant="outline"
            size="lg"
            aria-label={`${clinic.name}: বিস্তারিত দেখুন`}
            className="relative z-10 flex-1 rounded-xl px-3 text-primary lg:flex-none"
          >
            বিস্তারিত দেখুন
          </LinkButton>
          {directions ? (
            <LinkButton
              {...directions}
              variant="ghost"
              size="default"
              aria-label={`${clinic.name}: যাওয়ার পথ`}
              className="relative z-10 w-full gap-1.5 rounded-xl text-sm text-action"
            >
              <Navigation className="size-4" aria-hidden="true" />
              যাওয়ার পথ
            </LinkButton>
          ) : null}
        </div>
      </div>
    </article>
  )
}
