import Link from "next/link"
import { MapPin, ShieldCheck, Stethoscope } from "lucide-react"

import type { DoctorSummary } from "@arogdisha/contracts"
import { unavailable, verificationLabel } from "@/lib/public-display"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"

interface DoctorDirectoryCardProps {
  doctor: DoctorSummary
}

export function DoctorDirectoryCard({ doctor }: DoctorDirectoryCardProps) {
  const specialtiesText =
    doctor.specialties.map((item) => item.name).join(", ") || unavailable

  return (
    <article className="flex flex-col gap-3.5 rounded-lg border border-border bg-background p-4 transition-colors hover:border-action/40 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
      <div className="flex items-start gap-3.5 sm:contents">
        <div
          aria-hidden="true"
          className="flex size-14 shrink-0 items-center justify-center rounded-full border border-border bg-accent text-action sm:size-16"
        >
          <Stethoscope className="size-6 sm:size-7" />
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge
              variant="secondary"
              className="rounded-md px-2 py-0.5 text-xs font-medium"
            >
              {specialtiesText}
            </Badge>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
              <ShieldCheck
                className="size-3.5 text-action"
                aria-hidden="true"
              />
              {verificationLabel(doctor.verificationStatus)}
            </span>
          </div>

          <h3 className="text-base font-semibold leading-snug text-primary sm:text-xl">
            <Link
              href={`/doctors/${doctor.slug}`}
              className="hover:text-action hover:underline"
            >
              {doctor.fullName}
            </Link>
          </h3>

          <p className="text-sm text-foreground">{doctor.degrees}</p>

          <p className="flex items-start gap-1.5 text-xs text-muted-foreground sm:text-sm">
            <MapPin
              className="mt-0.5 size-3.5 shrink-0 text-action"
              aria-hidden="true"
            />
            <span className="line-clamp-2">
              {doctor.workplace ?? unavailable}
            </span>
          </p>
        </div>
      </div>

      <div className="shrink-0 border-t border-border pt-3 sm:border-t-0 sm:pt-0">
        <Button
          variant="outline"
          size="default"
          className="min-h-10 w-full rounded-lg text-sm font-semibold text-primary sm:w-40"
          render={<Link href={`/doctors/${doctor.slug}`} />}
        >
          প্রোফাইল দেখুন
        </Button>
      </div>
    </article>
  )
}
