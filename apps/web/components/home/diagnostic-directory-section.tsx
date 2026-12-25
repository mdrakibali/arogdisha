import Image from "next/image"
import Link from "next/link"
import { Building2, MapPin, Phone } from "lucide-react"

import type { PublicFacilityListItem } from "@arogdisha/contracts"
import { CardSlider } from "@/components/shared/card-slider"
import { LinkButton } from "@/components/shared/link-button"
import { publicMediaUrl } from "@/lib/api-configuration"
import { phoneHref } from "@/lib/public-display"

export function DiagnosticDirectorySection({
  centers,
}: {
  readonly centers: readonly PublicFacilityListItem[]
}) {
  return (
    <section
      aria-labelledby="diagnostic-directory-heading"
      className="bg-muted py-7 sm:py-12"
    >
      <CardSlider
        headingId="diagnostic-directory-heading"
        title="ক্লিনিক ও ডায়াগনস্টিক সেন্টার"
        description="ফোন করুন বা নামে চেপে ডাক্তার, সেবা ও ঠিকানা দেখুন।"
        action={
          <LinkButton href="/clinics" variant="outline" size="lg">
            সব সেন্টার
          </LinkButton>
        }
      >
        {centers.map((center) => {
          const image = publicMediaUrl(center.imageUrl)
          const phone = phoneHref(center.phonePrimary)
          return (
            <article
              key={center.id}
              className="group relative flex w-full flex-col gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-action/50 has-[h3_a:focus-visible]:ring-3 has-[h3_a:focus-visible]:ring-ring"
            >
              {image ? (
                <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-accent">
                  <Image
                    src={image}
                    unoptimized
                    alt={center.name}
                    fill
                    sizes="(max-width: 768px) 82vw, 280px"
                    className="object-cover"
                  />
                </div>
              ) : (
                <span className="flex size-12 items-center justify-center rounded-xl bg-accent text-action">
                  <Building2 className="size-6" aria-hidden="true" />
                </span>
              )}
              <div className="space-y-1">
                <h3 className="line-clamp-3 text-lg font-semibold leading-snug text-primary">
                  <Link
                    href={`/clinics/${encodeURIComponent(center.slug)}`}
                    className="outline-none after:absolute after:inset-0 group-hover:text-action"
                  >
                    {center.name}
                  </Link>
                </h3>
                <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin
                    className="size-4 shrink-0 text-action"
                    aria-hidden="true"
                  />
                  <span>{center.upazilaName}</span>
                </p>
              </div>
              {phone ? (
                <LinkButton
                  href={phone}
                  variant="outline"
                  size="lg"
                  aria-label={`${center.name}-এ কল করুন`}
                  className="relative z-10 mt-auto w-full gap-2 text-primary"
                >
                  <Phone className="size-4" aria-hidden="true" />
                  কল করুন
                </LinkButton>
              ) : null}
            </article>
          )
        })}
      </CardSlider>
    </section>
  )
}
