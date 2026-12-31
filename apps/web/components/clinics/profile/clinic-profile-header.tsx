import Image from "next/image"
import Link from "next/link"
import { Navigation, MapPin, Phone } from "lucide-react"

import type { ClinicDetailWithServices } from "@arogdisha/contracts"
import { LinkButton } from "@/components/shared/link-button"
import { EntityActions } from "@/components/shared/entity-actions"
import { VerifiedMark } from "@/components/shared/verified-mark"
import { directionsLink } from "@/lib/directions-link"
import { publicMediaUrl } from "@/lib/api-configuration"
import { phoneHref, unavailable } from "@/lib/public-display"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"

interface ClinicProfileHeaderProps {
  clinic: ClinicDetailWithServices
}

export function ClinicProfileHeader({ clinic }: ClinicProfileHeaderProps) {
  const image = publicMediaUrl(clinic.imageUrl)
  const directions = directionsLink({ ...clinic.location, slug: clinic.slug })

  const dial = phoneHref(clinic.phonePrimary)

  return (
    <section className="bg-muted py-5 sm:py-8 md:py-10">
      <div className="container space-y-4 sm:space-y-5">
        <PageBreadcrumb
          LinkComponent={Link}
          items={[
            { label: "হোম", href: "/" },
            { label: "ক্লিনিক ও ডায়াগনস্টিক", href: "/clinics" },
            { label: "প্রতিষ্ঠানের তথ্য" },
          ]}
          backHref="/clinics"
          backLabel="সব ক্লিনিক"
        />

        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-6">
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
              <div className="flex flex-wrap items-center gap-2">
                <VerifiedMark status={clinic.verificationStatus} />
                {clinic.dghsCode ? (
                  <span className="inline-flex items-center rounded-full bg-muted px-3 py-0.5 text-xs font-medium text-muted-foreground sm:text-sm">
                    DGHS কোড: {clinic.dghsCode}
                  </span>
                ) : null}
              </div>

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

              <div className="flex w-full flex-col gap-2.5 pt-1 sm:w-auto sm:flex-row sm:flex-wrap sm:gap-3">
                {dial ? (
                  <LinkButton
                    href={dial}
                    variant="action"
                    size="lg"
                    className="min-h-11 w-full gap-2 rounded-xl sm:w-auto"
                  >
                    <Phone className="size-4" aria-hidden="true" />
                    <span>কল করুন</span>
                  </LinkButton>
                ) : null}
                {directions ? (
                  <LinkButton
                    {...directions}
                    variant={dial ? "outline" : "action"}
                    size="lg"
                    className="min-h-11 w-full gap-1.5 rounded-xl sm:w-auto"
                  >
                    <span>যাওয়ার পথ</span>
                    <Navigation className="size-4" aria-hidden="true" />
                  </LinkButton>
                ) : null}
                <LinkButton
                  href={`/corrections?type=clinic&slug=${encodeURIComponent(clinic.slug)}&name=${encodeURIComponent(clinic.name)}`}
                  variant="outline"
                  size="lg"
                  className="min-h-11 w-full rounded-xl bg-background text-primary sm:w-auto"
                >
                  তথ্য সংশোধন প্রস্তাব
                </LinkButton>
                <EntityActions
                  item={{
                    entityType: "clinic_diagnostic",
                    entityId: clinic.id,
                  }}
                  title={clinic.name}
                  path={`/clinics/${clinic.slug}`}
                />
              </div>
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
