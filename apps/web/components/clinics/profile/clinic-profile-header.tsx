import Image from "next/image"
import { ExternalLink, MapPin, Phone } from "lucide-react"

import type { ClinicDetailWithServices } from "@arogdisha/contracts"
import { EntityActions } from "@/components/shared/entity-actions"
import { VerificationIcon } from "@/components/shared/verification-icon"
import { buildGoogleMapsDirectionsUrl } from "@arogdisha/utils"
import { publicMediaUrl } from "@/lib/api-configuration"
import { phoneHref, unavailable, verificationLabel } from "@/lib/public-display"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

interface ClinicProfileHeaderProps {
  clinic: ClinicDetailWithServices
}

export function ClinicProfileHeader({ clinic }: ClinicProfileHeaderProps) {
  const image = publicMediaUrl(clinic.imageUrl)
  const directionsUrl = buildGoogleMapsDirectionsUrl(
    clinic.location?.googleMapsUrl,
  )

  const dial = phoneHref(clinic.phonePrimary)

  return (
    <section className="bg-muted py-5 sm:py-8 md:py-10">
      <div className="container space-y-4 sm:space-y-5">
        <PageBreadcrumb
          items={[
            { label: "হোম", href: "/" },
            { label: "ক্লিনিক ও ডায়াগনস্টিক", href: "/clinics" },
            { label: "প্রতিষ্ঠানের তথ্য" },
          ]}
          backHref="/clinics"
          backLabel="সব ক্লিনিক"
        />

        <div
          className={
            image
              ? "grid items-center gap-5 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]"
              : "space-y-4"
          }
        >
          {image ? (
            <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-border bg-background md:aspect-[4/3]">
              <Image
                src={image}
                unoptimized
                alt={clinic.name}
                fill
                sizes="(max-width: 768px) 100vw, 500px"
                className="object-cover"
                priority
              />
            </div>
          ) : null}

          <div className="flex flex-col items-start gap-2.5 sm:gap-3">
            <Badge
              variant="secondary"
              className="inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-xs font-medium"
            >
              <VerificationIcon status={clinic.verificationStatus} />
              {verificationLabel(clinic.verificationStatus)}
            </Badge>

            <h1 className="text-2xl font-bold leading-snug text-primary sm:text-4xl">
              {clinic.name}
            </h1>

            <p className="flex items-center gap-1.5 text-sm text-muted-foreground sm:text-base">
              <MapPin
                className="size-4 shrink-0 text-action"
                aria-hidden="true"
              />
              {clinic.upazilaName}
            </p>

            <p className="text-sm text-foreground sm:text-base">
              DGHS নিবন্ধন কোড: {clinic.dghsCode ?? "প্রকাশিত হয়নি"}
            </p>

            <div className="flex w-full flex-col gap-2.5 pt-1 sm:w-auto sm:flex-row sm:flex-wrap sm:gap-3">
              {dial ? (
                <LinkButton
                  href={dial}
                  variant="action"
                  size="lg"
                  className="min-h-11 w-full gap-2 rounded-lg sm:w-auto"
                >
                  <Phone className="size-4" aria-hidden="true" />
                  <span>কল করুন</span>
                </LinkButton>
              ) : null}
              {directionsUrl ? (
                <LinkButton
                  href={directionsUrl}
                  variant={dial ? "outline" : "action"}
                  size="lg"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-11 w-full gap-1.5 rounded-lg sm:w-auto"
                >
                  <span>যাওয়ার পথ</span>
                  <ExternalLink className="size-4" aria-hidden="true" />
                </LinkButton>
              ) : null}
              <LinkButton
                href={`/corrections?type=clinic&slug=${encodeURIComponent(clinic.slug)}&name=${encodeURIComponent(clinic.name)}`}
                variant="outline"
                size="lg"
                className="min-h-11 w-full rounded-lg bg-background text-primary sm:w-auto"
              >
                তথ্য সংশোধন প্রস্তাব
              </LinkButton>
              <EntityActions
                place={{
                  href: `/clinics/${clinic.slug}`,
                  title: clinic.name,
                  detail: clinic.upazilaName,
                  phone: clinic.phonePrimary,
                }}
              />
            </div>
          </div>
        </div>

        <p className="rounded-lg border border-border bg-background px-3.5 py-2.5 text-xs text-muted-foreground sm:px-4 sm:py-3 sm:text-sm">
          উৎস: {clinic.sourceName ?? unavailable}
        </p>
      </div>
    </section>
  )
}
