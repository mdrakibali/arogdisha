import { unavailable, verificationLabel } from "@/lib/public-display"
import Link from "next/link"

import type { DoctorSummary } from "@arogdisha/contracts"
import { Avatar, AvatarFallback } from "@arogdisha/ui/components/ui/avatar"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"

interface DoctorDirectoryCardProps {
  doctor: DoctorSummary
}

export function DoctorDirectoryCard({ doctor }: DoctorDirectoryCardProps) {
  return (
    <article className="flex flex-col gap-5 rounded-xl border border-border bg-background p-5 sm:flex-row sm:items-center">
      <div className="flex min-h-[150px] w-full shrink-0 items-center justify-center rounded-xl border border-border bg-muted sm:w-[200px]">
        <Avatar
          aria-label={`ডা. ${doctor.fullName} এর প্রতীকী পরিচিতি`}
          className="size-20"
        >
          <AvatarFallback>
            {doctor.fullName.split(/\s+/).slice(0, 2).join(" ")}
          </AvatarFallback>
        </Avatar>
      </div>

      <div className="min-w-0 flex-1 space-y-1.5">
        <Badge variant="secondary" className="rounded-md px-3 py-1 text-sm">
          {doctor.specialties.map((item) => item.name).join(", ") ||
            unavailable}
        </Badge>
        <h3 className="text-xl font-semibold text-primary sm:text-2xl">
          {doctor.fullName}
        </h3>
        <p className="text-base text-muted-foreground">
          {doctor.workplace ?? unavailable}
        </p>
        <p className="text-base text-foreground">{doctor.degrees}</p>
        <p className="text-sm font-medium text-muted-foreground sm:text-base">
          {verificationLabel(doctor.verificationStatus)}
        </p>
      </div>

      <div className="shrink-0">
        <Button
          variant="outline"
          size="lg"
          className="w-full text-primary sm:w-44"
          render={<Link href={`/doctors/${doctor.slug}`} />}
        >
          প্রোফাইল দেখুন
        </Button>
      </div>
    </article>
  )
}
