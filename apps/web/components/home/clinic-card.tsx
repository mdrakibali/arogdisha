import Image from "next/image"
import Link from "next/link"
import { Clock, MapPin, Phone, ReceiptText, Stethoscope } from "lucide-react"
import type { PublicFacilityListItem } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"

import { Illustration } from "@/components/shared/illustration"
import { LinkButton } from "@/components/shared/link-button"
import { publicMediaUrl } from "@/lib/api-configuration"
import { phoneHref } from "@/lib/public-display"

export function HomeClinicCard({
  clinic,
}: {
  readonly clinic: PublicFacilityListItem
}) {
  const image = publicMediaUrl(clinic.imageUrl)
  const phone = phoneHref(clinic.phonePrimary)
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
          label: `${toBengaliNumber(clinic.testCount)}টি পরীক্ষার দাম`,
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
            sizes="(max-width: 768px) 82vw, 300px"
            className="object-cover"
          />
        ) : (
          <Illustration
            name="place-clinic"
            className="size-full object-cover object-bottom"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="line-clamp-2 text-lg font-semibold leading-snug text-primary">
          <Link
            href={`/clinics/${encodeURIComponent(clinic.slug)}`}
            className="outline-none after:absolute after:inset-0 group-hover:text-action"
          >
            {clinic.name}
          </Link>
        </h3>
        <ul className="space-y-2 text-sm text-foreground">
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
        </ul>
        {facts.length ? (
          <ul className="flex flex-wrap gap-2 text-sm font-medium text-primary">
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
        {phone ? (
          <LinkButton
            href={phone}
            variant="outline"
            size="lg"
            aria-label={`${clinic.name}-এ কল করুন`}
            className="relative z-10 mt-auto w-full gap-2 text-primary"
          >
            <Phone className="size-4" aria-hidden="true" />
            কল করুন
          </LinkButton>
        ) : null}
      </div>
    </article>
  )
}
