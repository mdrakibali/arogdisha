import Image from "next/image"
import Link from "next/link"
import { MapPin } from "lucide-react"

import type { ClinicDirectoryItem } from "@/types/clinic.type"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button, LinkButton } from "@arogdisha/ui/components/ui/button"

interface ClinicDirectoryCardProps {
  readonly clinic: ClinicDirectoryItem
}

export function ClinicDirectoryCard({ clinic }: ClinicDirectoryCardProps) {
  return (
    <article className="flex flex-col gap-5 rounded-xl border border-border bg-background p-5 sm:flex-row sm:items-center">
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl border border-border bg-muted sm:h-[150px] sm:w-[200px]">
        <Image
          src={clinic.imageSrc}
          alt={clinic.imageAlt}
          fill
          sizes="(max-width: 640px) 100vw, 200px"
          className="object-cover"
        />
      </div>

      <div className="min-w-0 flex-1 space-y-1.5">
        <Badge variant="secondary" className="rounded-md px-3 py-1 text-sm">
          {clinic.isSample ? "ডেমো প্রোফাইল" : "যাচাইাধীন"}
        </Badge>
        <h3 className="text-xl font-semibold text-primary sm:text-2xl">
          {clinic.name}
        </h3>
        <p className="flex items-center gap-1.5 text-base text-muted-foreground">
          <MapPin className="size-4 shrink-0 text-action" aria-hidden="true" />
          <span>{clinic.area}</span>
        </p>
        <p className="text-base text-foreground">
          {clinic.dghsCode
            ? `DGHS রেজিস্ট্রি কোড: ${clinic.dghsCode}`
            : "DGHS রেজিস্ট্রি কোড: যাচাইাধীন"}
        </p>
        <p className="text-sm text-muted-foreground">
          রেজিস্ট্রি পরিচয় · সেবা ও মূল্য ডেমো
        </p>
      </div>

      <div className="flex shrink-0 flex-col gap-2 sm:w-[178px]">
        <Button
          variant="outline"
          size="lg"
          className="w-full text-primary"
          render={<Link href={`/clinics/${clinic.id}`} />}
        >
          বিস্তারিত দেখুন
        </Button>
        {clinic.mapsUrl ? (
          <LinkButton
            href={clinic.mapsUrl}
            variant="outline"
            size="lg"
            className="w-full"
            target="_blank"
            rel="noreferrer"
          >
            মানচিত্রে খুঁজুন
          </LinkButton>
        ) : (
          <p className="px-2 text-center text-sm text-muted-foreground">
            ডেমো প্রতিষ্ঠানের মানচিত্র নেই
          </p>
        )}
      </div>
    </article>
  )
}
