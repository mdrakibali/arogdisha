import Link from "next/link"
import { Ambulance, Banknote, MapPin, Phone, Route } from "lucide-react"
import type { AmbulanceSummary } from "@arogdisha/contracts"

import { LinkButton } from "@/components/shared/link-button"
import { VerifiedMark } from "@/components/shared/verified-mark"
import { feeLabel, phoneHref, unavailable } from "@/lib/public-display"

type AmbulanceDirectoryCardProps = {
  readonly item: AmbulanceSummary
}

export function AmbulanceDirectoryCard({ item }: AmbulanceDirectoryCardProps) {
  const detailHref = `/ambulances/${encodeURIComponent(item.slug)}`
  const dialHref = phoneHref(item.phonePrimary)

  return (
    <article className="group relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-xs transition-all hover:border-destructive/40 hover:shadow-md has-[h3_a:focus-visible]:ring-3 has-[h3_a:focus-visible]:ring-ring sm:p-5 md:flex-row md:items-stretch md:gap-5">
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1 bg-transparent transition-colors group-hover:bg-destructive"
      />

      <div className="flex min-w-0 flex-1 items-start gap-4">
        <div className="flex size-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-destructive/15 via-status-pending-bg to-accent text-destructive ring-1 ring-destructive/15 sm:size-24">
          <Ambulance className="size-9 sm:size-10" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <VerifiedMark status={item.verificationStatus} />
            {item.vehicleType ? (
              <span className="inline-flex items-center rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-primary">
                {item.vehicleType}
              </span>
            ) : null}
          </div>

          <h3 className="text-lg font-bold leading-snug text-primary sm:text-xl">
            <Link
              href={detailHref}
              className="outline-none after:absolute after:inset-0 group-hover:text-action"
            >
              {item.name}
            </Link>
          </h3>

          <ul className="space-y-1.5 text-sm text-foreground">
            <li className="flex items-start gap-2">
              <MapPin
                className="mt-0.5 size-4 shrink-0 text-action"
                aria-hidden="true"
              />
              <span className="line-clamp-2">
                {item.address ?? item.upazilaName}
              </span>
            </li>
            {item.coverageArea ? (
              <li className="flex items-start gap-2">
                <Route
                  className="mt-0.5 size-4 shrink-0 text-action"
                  aria-hidden="true"
                />
                <span className="line-clamp-2">{item.coverageArea}</span>
              </li>
            ) : null}
            <li className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-2 font-medium">
                <Phone
                  className="size-4 shrink-0 text-action"
                  aria-hidden="true"
                />
                {item.phonePrimary ?? unavailable}
              </span>
              {item.publishedFareBdt ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-2.5 py-0.5 text-xs font-semibold text-primary sm:text-sm">
                  <Banknote className="size-4 text-action" aria-hidden="true" />
                  ভাড়া: {feeLabel(item.publishedFareBdt)}
                </span>
              ) : null}
            </li>
          </ul>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap gap-2 border-t border-border/70 pt-3 md:w-44 md:flex-col md:justify-center md:border-t-0 md:border-l md:pt-0 md:pl-5">
        {dialHref ? (
          <LinkButton
            href={dialHref}
            variant="action"
            size="lg"
            aria-label={`${item.name}: কল করুন`}
            className="relative z-10 flex-1 gap-2 rounded-xl px-3 md:flex-none"
          >
            <Phone className="size-4" aria-hidden="true" />
            কল করুন
          </LinkButton>
        ) : null}
        <LinkButton
          href={detailHref}
          variant="outline"
          size="lg"
          aria-label={`${item.name}: তথ্য দেখুন`}
          className="relative z-10 flex-1 rounded-xl px-3 text-primary md:flex-none"
        >
          তথ্য দেখুন
        </LinkButton>
      </div>
    </article>
  )
}
