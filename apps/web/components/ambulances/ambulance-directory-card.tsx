import Link from "next/link"
import { Ambulance, MapPin, Phone } from "lucide-react"

import type { AmbulanceSummary } from "@arogdisha/contracts"
import { unavailable } from "@/lib/public-display"
import { Button } from "@arogdisha/ui/components/ui/button"

type AmbulanceDirectoryCardProps = {
  item: AmbulanceSummary
}

export function AmbulanceDirectoryCard({ item }: AmbulanceDirectoryCardProps) {
  const detailHref = `/ambulances/${item.slug}`

  return (
    <article className="flex flex-col gap-3.5 rounded-lg border border-border bg-background p-4 transition-colors hover:border-action/40 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
      <div className="flex items-start gap-3.5 sm:contents">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-border bg-accent text-action sm:size-16">
          <Ambulance className="size-6 sm:size-8" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="text-base font-semibold leading-snug text-primary sm:text-xl">
            <Link
              href={detailHref}
              className="hover:text-action hover:underline"
            >
              {item.name}
            </Link>
          </h3>

          <p className="flex items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
            <MapPin
              className="size-3.5 shrink-0 text-action"
              aria-hidden="true"
            />
            <span>{item.upazilaName}</span>
          </p>

          <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
            <Phone
              className="size-3.5 shrink-0 text-action"
              aria-hidden="true"
            />
            <span>{item.phonePrimary ?? unavailable}</span>
          </p>
        </div>
      </div>

      <div className="shrink-0 border-t border-border pt-3 sm:w-40 sm:border-t-0 sm:pt-0">
        <Button
          variant="outline"
          size="default"
          className="min-h-10 w-full rounded-lg text-sm font-semibold text-primary"
          render={<Link href={detailHref} />}
        >
          তথ্য দেখুন
        </Button>
      </div>
    </article>
  )
}
