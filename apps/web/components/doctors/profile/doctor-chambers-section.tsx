import Link from "next/link"
import { ExternalLink } from "lucide-react"

import type { DoctorChamberSchedule } from "@/types/doctor.type"
import { buildGoogleMapsDirectionsUrl } from "@arogdisha/utils"
import { Button, LinkButton } from "@arogdisha/ui/components/ui/button"

interface DoctorChambersSectionProps {
  readonly chambers: readonly DoctorChamberSchedule[]
  readonly doctorSlug: string
  readonly doctorName: string
}

export function DoctorChambersSection({
  chambers,
  doctorSlug,
  doctorName,
}: DoctorChambersSectionProps) {
  return (
    <section
      id="chambers"
      aria-labelledby="doctor-chambers-heading"
      className="scroll-mt-24 bg-background py-10"
    >
      <div className="container space-y-5">
        <div className="space-y-1.5">
          <h2
            id="doctor-chambers-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            চেম্বার ও সাপ্তাহিক সময়সূচি
          </h2>
          <p className="text-base text-muted-foreground">
            প্রতিটি চেম্বারের দিন, সময়, ফি ও যোগাযোগ আলাদা থাকবে। যাওয়ার আগে
            নিশ্চিত করুন।
          </p>
        </div>

        <div className="space-y-4">
          {chambers.map((chamber) => (
            <article
              key={chamber.id}
              className="space-y-4 rounded-xl border border-border bg-background p-6"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-primary sm:text-2xl">
                    {chamber.chamberName}
                  </h3>
                  <p className="text-base text-muted-foreground">
                    {chamber.locationLabel}
                  </p>
                </div>

                {(() => {
                  const directionsUrl = buildGoogleMapsDirectionsUrl(
                    chamber.mapsUrl,
                  )
                  return directionsUrl ? (
                    <LinkButton
                      href={directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="outline"
                      size="lg"
                      className="text-primary sm:w-52"
                    >
                      <span>যাওয়ার পথ</span>
                      <ExternalLink className="size-4" aria-hidden="true" />
                    </LinkButton>
                  ) : null
                })()}
              </div>

              <dl className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground sm:text-base">
                    দিন
                  </dt>
                  <dd className="text-lg font-semibold text-primary">
                    {chamber.days}
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground sm:text-base">
                    সময়
                  </dt>
                  <dd className="text-lg font-semibold text-primary">
                    {chamber.hours}
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground sm:text-base">
                    সিরিয়াল / ফোন
                  </dt>
                  <dd className="text-lg font-semibold text-primary">
                    {chamber.serialPhone}
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground sm:text-base">
                    ভিজিট ফি
                  </dt>
                  <dd className="text-lg font-semibold text-primary">
                    {chamber.visitFee}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <Button
            variant="outline"
            size="lg"
            className="text-primary"
            render={<Link href="/contribute/doctor" />}
          >
            আরও চেম্বারের তথ্য যোগ করুন
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="text-primary"
            render={
              <Link
                href={`/corrections?type=doctor&slug=${encodeURIComponent(doctorSlug)}&name=${encodeURIComponent(doctorName)}`}
              />
            }
          >
            তথ্য সম্পাদনা / সময়সূচি সংশোধনের প্রস্তাব
          </Button>
        </div>
      </div>
    </section>
  )
}
