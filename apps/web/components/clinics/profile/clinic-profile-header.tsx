import Image from "next/image"
import Link from "next/link"
import { MapPin } from "lucide-react"

import type { ClinicDetailWithServices } from "@arogdisha/contracts"
import { publicMediaUrl } from "@/lib/api-client"
import { unavailable, verificationLabel } from "@/lib/public-display"
import { buildGoogleMapsDirectionsUrl } from "@arogdisha/utils"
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

  return (
    <section className="bg-muted py-8 md:py-10">
      <div className="container flex flex-col gap-5">
        <nav
          aria-label="ব্রেডক্রাম্ব"
          className="flex items-center gap-2 text-sm text-muted-foreground"
        >
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-sm hover:text-primary"
          >
            হোম
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href="/clinics"
            className="inline-flex min-h-11 items-center rounded-sm hover:text-primary"
          >
            ক্লিনিক ও ডায়াগনস্টিক
          </Link>
        </nav>
        <div className="flex flex-col gap-2">
          <Badge variant="secondary" className="w-fit">
            {verificationLabel(clinic.verificationStatus)}
          </Badge>
          <h1 className="text-3xl font-bold leading-tight text-primary sm:text-4xl">
            {clinic.name}
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            প্রতিষ্ঠানের পরিচিতি, পরীক্ষার মূল্য ও যোগাযোগের তথ্য।
          </p>
        </div>

        <div className="grid items-center gap-5 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="relative order-2 aspect-[4/3] overflow-hidden rounded-xl border border-border bg-background md:order-1">
            {image ? (
              <Image
                src={image}
                unoptimized
                alt={clinic.name}
                fill
                sizes="(max-width: 768px) 100vw, 560px"
                className="object-cover"
                priority
              />
            ) : null}
          </div>

          <div className="order-1 flex flex-col items-start gap-4 md:order-2">
            <p className="flex items-center gap-2 text-base text-muted-foreground">
              <MapPin
                className="size-5 shrink-0 text-action"
                aria-hidden="true"
              />
              {clinic.upazilaName}
            </p>
            <p className="text-base text-foreground">
              DGHS নিবন্ধন কোড: {clinic.dghsCode ?? "প্রকাশিত হয়নি"}
            </p>
            <div className="flex flex-wrap gap-3">
              {directionsUrl ? (
                <LinkButton
                  href={directionsUrl}
                  variant="action"
                  size="lg"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Google Maps-এ খুঁজুন
                </LinkButton>
              ) : null}
              <LinkButton
                href={`/corrections?type=clinic&slug=${encodeURIComponent(clinic.slug)}&name=${encodeURIComponent(clinic.name)}`}
                variant="outline"
                size="lg"
                className="bg-background text-primary"
              >
                তথ্য সম্পাদনা / হালনাগাদ প্রস্তাব করুন
              </LinkButton>
            </div>
          </div>
        </div>
        <p className="rounded-lg border border-border bg-background px-4 py-3 text-sm text-muted-foreground sm:text-base">
          {clinic.sourceName ?? unavailable}
        </p>
      </div>
    </section>
  )
}
