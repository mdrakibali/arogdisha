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

import { Illustration } from "@/components/shared/illustration"
import { LinkButton } from "@/components/shared/link-button"
import { VerifiedMark } from "@/components/shared/verified-mark"
import { publicMediaUrl } from "@/lib/api-configuration"
import { directionsLink } from "@/lib/directions-link"
import { phoneHref } from "@/lib/public-display"

export function HomeClinicCard({
  clinic,
}: {
  readonly clinic: PublicFacilityListItem
}) {
  const image = publicMediaUrl(clinic.imageUrl)
  const phone = phoneHref(clinic.phonePrimary)
  const href = `/clinics/${encodeURIComponent(clinic.slug)}`
  const directions = directionsLink(clinic)
  const facts = [
    clinic.doctorCount
      ? {
          icon: Stethoscope,
          label: `${toBengaliNumber(clinic.doctorCount)} জন ডাক্তার`,
        }
      : null,
    clinic.testCount
      ? {
          icon: ReceiptText,
          label: `${toBengaliNumber(clinic.testCount)}টি টেস্টের দাম`,
        }
      : null,
  ].filter((fact) => fact !== null)

  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-action/50 has-[h3_a:focus-visible]:ring-3 has-[h3_a:focus-visible]:ring-ring">
      <div className="relative aspect-[2/1] w-full overflow-hidden bg-accent">
        {image ? (
          <Image
            src={image}
            unoptimized
            alt={clinic.name}
            fill
            sizes="(max-width: 768px) 82vw, 390px"
            className="object-cover"
          />
        ) : (
          <Illustration
            name="place-clinic"
            className="size-full object-cover object-bottom"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3.5 p-5">
        <h3 className="line-clamp-2 text-xl font-semibold leading-snug text-primary">
          <Link
            href={href}
            className="outline-none after:absolute after:inset-0 group-hover:text-action"
          >
            {clinic.name}
          </Link>
        </h3>
        <ul className="space-y-2.5 text-base text-foreground">
          <li className="flex items-start gap-2">
            <MapPin
              className="mt-1 size-4 shrink-0 text-action"
              aria-hidden="true"
            />
            <span className="line-clamp-2">
              {clinic.address ?? clinic.upazilaName}
            </span>
          </li>
          {clinic.openingHours ? (
            <li className="flex items-start gap-2">
              <Clock
                className="mt-1 size-4 shrink-0 text-action"
                aria-hidden="true"
              />
              <span className="line-clamp-2">{clinic.openingHours}</span>
            </li>
          ) : null}
          {clinic.phonePrimary ? (
            <li className="flex items-start gap-2">
              <Phone
                className="mt-1 size-4 shrink-0 text-action"
                aria-hidden="true"
              />
              {clinic.phonePrimary}
            </li>
          ) : null}
          {clinic.dghsCode ? (
            <li className="flex items-start gap-2">
              <FileText
                className="mt-1 size-4 shrink-0 text-action"
                aria-hidden="true"
              />
              DGHS কোড {clinic.dghsCode}
            </li>
          ) : null}
          {clinic.verificationStatus === "PENDING" ? null : (
            <li>
              <VerifiedMark
                status={clinic.verificationStatus}
                className="text-base"
              />
            </li>
          )}
        </ul>
        {facts.length ? (
          <ul className="flex flex-wrap gap-2 text-base font-medium text-primary">
            {facts.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-2.5 py-1"
              >
                <Icon className="size-4 text-action" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-auto flex gap-2 pt-1">
          {phone ? (
            <LinkButton
              href={phone}
              variant="action"
              size="lg"
              aria-label={`${clinic.name}: কল করুন`}
              className="relative z-10 flex-1 gap-2 px-3"
            >
              <Phone className="size-4" aria-hidden="true" />
              কল করুন
            </LinkButton>
          ) : null}
          {directions ? (
            <LinkButton
              {...directions}
              variant="outline"
              size="lg"
              aria-label={`${clinic.name}: যাওয়ার পথ`}
              className="relative z-10 flex-1 gap-2 px-3 text-primary"
            >
              <Navigation className="size-4" aria-hidden="true" />
              যাওয়ার পথ
            </LinkButton>
          ) : (
            <LinkButton
              href={href}
              variant="outline"
              size="lg"
              aria-label={`${clinic.name}: বিস্তারিত`}
              className="relative z-10 flex-1 px-3 text-primary"
            >
              বিস্তারিত
            </LinkButton>
          )}
        </div>
      </div>
    </article>
  )
}
