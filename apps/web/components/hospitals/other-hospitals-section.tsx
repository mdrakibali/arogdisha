import Image from "next/image"
import Link from "next/link"
import { ArrowRight, MapPin } from "lucide-react"

import type { PublicFacilityListItem } from "@arogdisha/contracts"
import { publicMediaUrl } from "@/lib/api-configuration"

export function OtherHospitalsSection({
  hospitals,
}: {
  hospitals: PublicFacilityListItem[]
}) {
  if (!hospitals.length) return null
  return (
    <section
      id="other-hospitals"
      aria-labelledby="other-hospitals-heading"
      className="scroll-mt-24 border-t border-border bg-muted py-10 md:py-12"
    >
      <div className="container space-y-5">
        <div className="space-y-1.5">
          <h2
            id="other-hospitals-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            জেলার অন্যান্য হাসপাতাল
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            বাড়ির কাছের হাসপাতালে আগে যোগাযোগ করতে পারেন।
          </p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {hospitals.map((hospital) => {
            const photo = publicMediaUrl(hospital.imageUrl)
            return (
              <li key={hospital.id}>
                <Link
                  href={`/hospitals/${encodeURIComponent(hospital.slug)}`}
                  className="group flex h-full items-center gap-4 rounded-2xl border border-border bg-card p-3 shadow-xs transition-all hover:border-action/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
                >
                  <span className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-accent">
                    <Image
                      src={photo ?? "/illustrations/place-hospital.svg"}
                      alt=""
                      fill
                      sizes="112px"
                      unoptimized
                      className="object-cover"
                    />
                  </span>
                  <span className="min-w-0 flex-1 space-y-1">
                    <span className="block text-base font-semibold leading-snug text-primary group-hover:text-action">
                      {hospital.name}
                    </span>
                    <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <MapPin
                        className="size-4 shrink-0 text-action"
                        aria-hidden="true"
                      />
                      {hospital.upazilaName}
                    </span>
                  </span>
                  <ArrowRight
                    className="size-4 shrink-0 text-action"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
