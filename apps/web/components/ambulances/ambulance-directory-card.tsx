import { unavailable } from "@/lib/public-display"
import Link from "next/link"
import { Ambulance } from "lucide-react"

import type { AmbulanceSummary } from "@arogdisha/contracts"
import { Button } from "@arogdisha/ui/components/ui/button"

type AmbulanceDirectoryCardProps = {
  item: AmbulanceSummary
}

export function AmbulanceDirectoryCard({ item }: AmbulanceDirectoryCardProps) {
  return (
    <article className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center">
      <div className="flex size-[68px] shrink-0 items-center justify-center rounded-[10px] bg-accent sm:w-[72px]">
        <Ambulance className="size-9 text-action" aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1 space-y-1.5">
        <h3 className="text-xl font-semibold leading-snug text-primary sm:text-2xl">
          {item.name}
        </h3>
        <p className="text-base text-muted-foreground sm:text-lg">
          {item.upazilaName}
        </p>
        <p className="text-base font-medium text-foreground">
          {item.phonePrimary ?? unavailable}
        </p>
      </div>

      <div className="shrink-0 sm:w-[180px]">
        <Button
          variant="outline"
          size="lg"
          className="w-full text-sm font-semibold text-primary sm:text-base"
          render={<Link href={`/ambulances/${item.slug}`} />}
        >
          তথ্য দেখুন
        </Button>
      </div>
    </article>
  )
}
