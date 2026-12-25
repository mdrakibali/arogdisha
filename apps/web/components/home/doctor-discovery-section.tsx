import Image from "next/image"
import Link from "next/link"
import { Clock, MapPin } from "lucide-react"

import type { DoctorSummary } from "@arogdisha/contracts"
import { publicMediaUrl } from "@/lib/api-client"
import { unavailable, verificationLabel } from "@/lib/public-display"
import { Avatar, AvatarFallback } from "@arogdisha/ui/components/ui/avatar"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { LinkButton } from "@arogdisha/ui/components/ui/button"
import { Card, CardContent } from "@arogdisha/ui/components/ui/card"

export function DoctorDiscoverySection({
  doctors,
}: {
  doctors: DoctorSummary[]
}) {
  return (
    <section
      aria-labelledby="doctor-discovery-heading"
      className="bg-background py-7 sm:py-10"
    >
      <div className="container space-y-5 sm:space-y-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-4">
          <div className="max-w-2xl space-y-1">
            <h2
              id="doctor-discovery-heading"
              className="text-xl font-bold text-primary sm:text-3xl"
            >
              ঠাকুরগাঁওয়ের ডাক্তার খুঁজুন
            </h2>
            <p className="text-sm text-muted-foreground sm:text-lg">
              বিশেষজ্ঞ বিভাগ অনুযায়ী ডাক্তার খুঁজুন। চেম্বারের ঠিকানা, প্রকাশিত সময়সূচি ও
              ভিজিট ফি দেখুন।
            </p>
          </div>

          <LinkButton
            href="/doctors"
            variant="outline"
            size="lg"
            className="w-full sm:w-auto"
          >
            সব ডাক্তার দেখুন
          </LinkButton>
        </div>

        <div className="grid gap-4 md:grid-cols-3 md:gap-6">
          {doctors.map((doctor) => {
            const imageSrc = publicMediaUrl(doctor.imageUrl)
            const href = `/doctors/${encodeURIComponent(doctor.slug)}`
            return (
              <Card
                key={doctor.id}
                className="group h-full border-border bg-background py-0 transition-colors hover:border-action/50"
              >
                <CardContent className="flex h-full flex-col gap-2.5 p-4">
                  <div className="space-y-1">
                    {imageSrc ? (
                      <div className="relative aspect-[357/192] w-full overflow-hidden rounded-[10px] border border-border bg-muted">
                        <Image
                          src={imageSrc}
                          unoptimized={imageSrc.startsWith("http")}
                          alt={
                            doctor.imageAlt ??
                            `${doctor.fullName} এর চিকিৎসাসেবার প্রতীকী ছবি`
                          }
                          fill
                          sizes="(max-width: 768px) 100vw, 357px"
                          className="object-cover object-top"
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-[357/192] w-full items-center justify-center rounded-[10px] border border-border bg-muted">
                        <Avatar
                          aria-label={`${doctor.fullName} এর প্রতীকী পরিচিতি`}
                          className="size-20"
                        >
                          <AvatarFallback className="text-lg font-semibold">
                            {doctor.fullName.split(/\s+/).slice(0, 2).join(" ")}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {imageSrc ? "চিকিৎসাসেবার প্রতীকী ছবি" : "ছবি প্রকাশিত নয়"}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <Badge
                      variant="secondary"
                      className="rounded-md px-2.5 py-0.5 text-xs"
                    >
                      {doctor.specialties.map((item) => item.name).join(", ") ||
                        unavailable}
                    </Badge>
                    <h3 className="text-lg font-semibold text-primary sm:text-xl">
                      <Link
                        href={href}
                        className="rounded-sm transition-colors hover:text-action focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
                      >
                        {doctor.fullName}
                      </Link>
                    </h3>
                    <p className="text-sm text-foreground">{doctor.degrees}</p>
                  </div>

                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p className="flex items-start gap-2">
                      <MapPin
                        className="mt-0.5 size-4 shrink-0 text-action"
                        aria-hidden="true"
                      />
                      <span>{doctor.workplace ?? unavailable}</span>
                    </p>
                    <p className="flex items-start gap-2">
                      <Clock
                        className="mt-0.5 size-4 shrink-0 text-action"
                        aria-hidden="true"
                      />
                      <span>
                        {verificationLabel(doctor.verificationStatus)}
                      </span>
                    </p>
                  </div>

                  <div className="mt-auto space-y-2.5 border-t border-border pt-2.5">
                    <LinkButton
                      href={href}
                      variant="outline"
                      size="lg"
                      className="w-full text-primary hover:border-action/60 hover:text-action"
                    >
                      প্রোফাইল দেখুন
                    </LinkButton>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <p className="text-sm text-muted-foreground">
          প্রকাশিত তথ্য: Doclist BD · চেম্বার ও নিবন্ধন সরাসরি যাচাই করুন।
        </p>
      </div>
    </section>
  )
}
