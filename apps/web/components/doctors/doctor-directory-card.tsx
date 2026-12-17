import Link from "next/link"

import type { DoctorDirectoryItem } from "@/types/doctor.type"
import { Avatar, AvatarFallback } from "@arogdisha/ui/components/ui/avatar"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"

interface DoctorDirectoryCardProps {
  readonly doctor: DoctorDirectoryItem
}

export function DoctorDirectoryCard({ doctor }: DoctorDirectoryCardProps) {
  return (
    <article className="flex flex-col gap-5 rounded-xl border border-border bg-background p-5 sm:flex-row sm:items-center">
      <div className="flex min-h-[150px] w-full shrink-0 items-center justify-center rounded-xl border border-border bg-muted sm:w-[200px]">
        <Avatar
          aria-label={`ডা. ${doctor.name} এর প্রতীকী পরিচিতি`}
          className="size-20"
        >
          <AvatarFallback>{doctor.initials}</AvatarFallback>
        </Avatar>
      </div>

      <div className="min-w-0 flex-1 space-y-1.5">
        <Badge variant="secondary" className="rounded-md px-3 py-1 text-sm">
          {doctor.specialty}
        </Badge>
        <h3 className="text-xl font-semibold text-primary sm:text-2xl">
          {doctor.name}
        </h3>
        <p className="text-base text-muted-foreground">{doctor.chamberName}</p>
        <p className="text-base text-foreground">{doctor.degrees}</p>
        <p className="text-sm font-medium text-muted-foreground sm:text-base">
          {doctor.ratingLabel}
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
