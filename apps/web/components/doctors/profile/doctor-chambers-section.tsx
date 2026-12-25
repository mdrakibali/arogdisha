import Link from "next/link"
import { ExternalLink, Phone } from "lucide-react"

import {
  WEEKDAY_LABEL_BN,
  type DoctorChamberSummary,
} from "@arogdisha/contracts"
import {
  feeLabel,
  freshnessLabel,
  phoneHref,
  unavailable,
} from "@/lib/public-display"
import { buildGoogleMapsDirectionsUrl } from "@arogdisha/utils"
import { CopyPhoneButton } from "@/components/shared/copy-phone-button"
import { Button, LinkButton } from "@arogdisha/ui/components/ui/button"

interface DoctorChambersSectionProps {
  chambers: DoctorChamberSummary[]
  doctorSlug: string
  doctorName: string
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
      className="scroll-mt-24 bg-background py-7 sm:py-10"
    >
      <div className="container space-y-4 sm:space-y-5">
        <div className="space-y-1">
          <h2
            id="doctor-chambers-heading"
            className="text-xl font-bold text-primary sm:text-3xl"
          >
            চেম্বার ও সাপ্তাহিক সময়সূচি
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            প্রতিটি চেম্বারের দিন, সময়, ফি ও যোগাযোগ আলাদা থাকবে। যাওয়ার আগে
            নিশ্চিত করুন।
          </p>
        </div>

        <div className="space-y-3.5 sm:space-y-4">
          {!chambers.length ? (
            <p className="rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
              প্রকাশিত চেম্বার নেই।
            </p>
          ) : null}
          {chambers.map((chamber) => (
            <article
              key={chamber.id}
              className="space-y-3.5 rounded-lg border border-border bg-background p-4 sm:space-y-4 sm:rounded-xl sm:p-6"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start sm:gap-4">
                <div className="space-y-0.5">
                  <h3 className="text-lg font-bold text-primary sm:text-2xl">
                    {chamber.chamberName}
                  </h3>
                  <p className="text-sm text-muted-foreground sm:text-base">
                    {chamber.address ?? chamber.upazilaName}
                  </p>
                </div>

                {(() => {
                  const directionsUrl = buildGoogleMapsDirectionsUrl(
                    chamber.googleMapsUrl,
                  )
                  return directionsUrl ? (
                    <LinkButton
                      href={directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="outline"
                      size="default"
                      className="min-h-10 w-full rounded-lg text-primary sm:w-44"
                    >
                      <span>যাওয়ার পথ</span>
                      <ExternalLink className="size-4" aria-hidden="true" />
                    </LinkButton>
                  ) : null
                })()}
              </div>

              <dl className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-1 lg:col-span-2">
                  <dt className="text-sm text-muted-foreground">দিন ও সময়</dt>
                  <dd>
                    {chamber.slots.some((slot) => slot.isActive) ? (
                      <ul>
                        {chamber.slots
                          .filter((slot) => slot.isActive)
                          .map((slot) => (
                            <li key={slot.id}>
                              {slot.weekdayLabelBn ??
                                WEEKDAY_LABEL_BN[slot.weekday]}{" "}
                              · {slot.startTimeDhaka.slice(0, 5)}–
                              {slot.endTimeDhaka.slice(0, 5)}
                            </li>
                          ))}
                      </ul>
                    ) : (
                      "প্রকাশিত সময়সূচি নেই"
                    )}
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground sm:text-base">
                    সিরিয়াল / ফোন
                  </dt>
                  <dd className="text-lg font-semibold text-primary">
                    {(() => {
                      const dial = phoneHref(chamber.serialPhone)
                      return dial && chamber.serialPhone ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={dial}
                            className="inline-flex min-h-9 items-center gap-1.5 text-action hover:underline"
                          >
                            <Phone
                              className="size-4 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{chamber.serialPhone}</span>
                          </a>
                          <CopyPhoneButton phone={chamber.serialPhone} />
                        </div>
                      ) : (
                        (chamber.serialPhone ?? unavailable)
                      )
                    })()}
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground sm:text-base">
                    ভিজিট ফি
                  </dt>
                  <dd className="text-lg font-semibold text-primary">
                    {feeLabel(chamber.visitFeeBdt)}
                  </dd>
                </div>
              </dl>
              <Link
                className="inline-flex min-h-11 items-center text-action underline"
                href={`/corrections?type=doctor_chamber&slug=${encodeURIComponent(doctorSlug)}&item=${encodeURIComponent(chamber.id)}`}
              >
                চেম্বারের তথ্য সংশোধন করুন
              </Link>
              <p className="text-sm text-muted-foreground">
                {[
                  chamber.sourceName,
                  freshnessLabel(chamber.lastVerifiedAt, chamber.isStale),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </article>
          ))}
        </div>

        <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:gap-3">
          <Button
            variant="outline"
            size="lg"
            className="min-h-11 w-full rounded-lg text-primary sm:w-auto"
            render={<Link href="/contribute/doctor" />}
          >
            আরও চেম্বারের তথ্য যোগ করুন
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="min-h-11 w-full rounded-lg text-primary sm:w-auto"
            render={
              <Link
                href={`/corrections?type=doctor&slug=${encodeURIComponent(doctorSlug)}&name=${encodeURIComponent(doctorName)}`}
              />
            }
          >
            তথ্য সংশোধনের প্রস্তাব
          </Button>
        </div>
      </div>
    </section>
  )
}
