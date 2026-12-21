import Image from "next/image"
import Link from "next/link"
import { ExternalLink } from "lucide-react"

import type { HospitalDetail } from "@arogdisha/contracts"
import { publicMediaUrl } from "@/lib/api-client"
import {
  freshnessLabel,
  unavailable,
  verificationLabel,
} from "@/lib/public-display"
import { buildGoogleMapsDirectionsUrl } from "@arogdisha/utils"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button, LinkButton } from "@arogdisha/ui/components/ui/button"

interface HospitalIdentitySectionProps {
  hospital: HospitalDetail
}

export function HospitalIdentitySection({
  hospital,
}: HospitalIdentitySectionProps) {
  const directionsUrl = buildGoogleMapsDirectionsUrl(
    hospital.location?.googleMapsUrl,
  )

  const photo = publicMediaUrl(hospital.imageUrl)
  const facts = hospital.dghsCode
    ? [{ id: "dghs", label: "প্রতিষ্ঠান কোড", value: hospital.dghsCode }]
    : []
  return (
    <section
      aria-labelledby="hospital-profile-heading"
      className="bg-muted py-8 md:py-10"
    >
      <div className="container space-y-6">
        <nav
          aria-label="ব্রেডক্রাম্ব"
          className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground sm:text-base"
        >
          <Link href="/" className="transition-colors hover:text-primary">
            হোম
          </Link>
          <span aria-hidden="true">/</span>
          <span>হাসপাতাল</span>
          <span aria-hidden="true">/</span>
          <span className="text-foreground">{hospital.name}</span>
        </nav>

        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-4 lg:col-span-7">
            <Badge
              variant="secondary"
              className="rounded-md bg-accent px-3 py-1 text-sm font-medium text-primary"
            >
              {verificationLabel(hospital.verificationStatus)}
            </Badge>

            <h1
              id="hospital-profile-heading"
              className="text-3xl font-bold leading-tight text-primary sm:text-4xl lg:text-[2.75rem] lg:leading-[1.35]"
            >
              {hospital.name}
            </h1>

            <p className="text-base text-muted-foreground sm:text-lg">
              {hospital.location?.address ?? hospital.upazilaName}
            </p>

            <p className="text-sm font-medium text-action sm:text-base">
              {hospital.sourceName ?? unavailable}
            </p>

            <dl className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-3 sm:gap-6">
              {facts.map((fact) => (
                <div key={fact.id} className="space-y-1">
                  <dt className="text-sm font-medium text-muted-foreground">
                    {fact.label}
                  </dt>
                  <dd className="text-lg font-semibold text-primary">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <LinkButton href="#contacts" variant="action" size="lg">
                যোগাযোগ দেখুন
              </LinkButton>
              {directionsUrl ? (
                <LinkButton
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outline"
                  size="lg"
                  className="text-primary"
                >
                  <span>যাওয়ার পথ</span>
                  <ExternalLink className="size-4" aria-hidden="true" />
                </LinkButton>
              ) : null}
              <Button
                variant="outline"
                size="lg"
                className="text-primary"
                render={<Link href={"/hospital-guide"} />}
              >
                হাসপাতাল গাইড
              </Button>
              <LinkButton
                href={`/corrections?type=hospital&name=${encodeURIComponent(hospital.name)}`}
                variant="outline"
                size="lg"
                className="text-primary"
              >
                তথ্য সম্পাদনা / সংশোধন প্রস্তাব
              </LinkButton>
            </div>
          </div>

          <div className="space-y-2 lg:col-span-5">
            <div className="relative aspect-[460/270] w-full overflow-hidden rounded-xl border border-border bg-background">
              <Image
                src={photo ?? "/images/hospitals/care-scene.png"}
                unoptimized={Boolean(photo)}
                alt={photo ? hospital.name : "স্বাস্থ্যসেবার প্রতীকী ছবি"}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 460px"
                className="object-cover"
              />
            </div>
            <p className="text-sm text-muted-foreground">
              {photo ? "" : "প্রতীকী ছবি"}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 rounded-xl border border-border bg-background p-4 sm:flex-row sm:items-center sm:gap-4">
          <p className="shrink-0 text-base font-semibold text-primary sm:min-w-48">
            তথ্য যাচাই
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {freshnessLabel(hospital.lastVerifiedAt, hospital.isStale)}
          </p>
        </div>
      </div>
    </section>
  )
}
