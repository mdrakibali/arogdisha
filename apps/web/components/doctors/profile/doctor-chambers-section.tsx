import { LinkButton } from "@/components/shared/link-button"
import { EmptyState } from "@/components/shared/empty-state"
import { scheduleLines } from "@/lib/chamber-schedule"
import Link from "next/link"
import { Navigation, Phone } from "lucide-react"

import type {
  ChamberProposal,
  DoctorChamberSummary,
} from "@arogdisha/contracts"
import { ChamberProposalNotice } from "@/components/doctors/profile/chamber-proposal-notice"
import {
  feeLabel,
  freshnessLabel,
  phoneHref,
  unavailable,
} from "@/lib/public-display"
import { directionsLink } from "@/lib/directions-link"
import { CopyPhoneButton } from "@/components/shared/copy-phone-button"
import { Button } from "@arogdisha/ui/components/ui/button"

interface DoctorChambersSectionProps {
  chambers: DoctorChamberSummary[]
  doctorSlug: string
  doctorName: string
  proposals: ChamberProposal[]
  viewer: "signed-in" | "signed-out"
}

export function DoctorChambersSection({
  chambers,
  doctorSlug,
  doctorName,
  proposals,
  viewer,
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
            <EmptyState
              title="চেম্বারের তথ্য এখনো যোগ হয়নি"
              description="জানা থাকলে নিচের বোতাম থেকে যোগ করতে পারেন।"
            />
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
                  const directions = directionsLink({
                    slug: chamber.facility?.slug ?? "",
                    latitude: chamber.facility?.latitude,
                    longitude: chamber.facility?.longitude,
                    googleMapsUrl: chamber.googleMapsUrl,
                  })
                  return directions ? (
                    <LinkButton
                      {...directions}
                      variant="outline"
                      size="default"
                      className="min-h-10 w-full rounded-lg text-primary sm:w-44"
                    >
                      <span>যাওয়ার পথ</span>
                      <Navigation className="size-4" aria-hidden="true" />
                    </LinkButton>
                  ) : null
                })()}
              </div>

              <dl className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-1 lg:col-span-2">
                  <dt className="text-sm text-muted-foreground">দিন ও সময়</dt>
                  <dd className="space-y-1.5">
                    {scheduleLines(chamber.slots).map(({ time, days }) => (
                      <p key={time}>
                        <span className="font-medium text-foreground">
                          {days}
                        </span>{" "}
                        <span className="block text-muted-foreground">
                          {time}
                        </span>
                      </p>
                    ))}
                    {chamber.slots.some((slot) => slot.isActive)
                      ? null
                      : "প্রকাশিত সময়সূচি নেই"}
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
              {proposals
                .filter((proposal) => proposal.chamberId === chamber.id)
                .map((proposal) => (
                  <ChamberProposalNotice
                    key={proposal.id}
                    proposal={proposal}
                    doctorSlug={doctorSlug}
                    viewer={viewer}
                  />
                ))}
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
