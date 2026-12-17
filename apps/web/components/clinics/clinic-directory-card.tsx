import Image from "next/image"
import Link from "next/link"
import { MapPin, Star } from "lucide-react"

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
        <Badge
          variant="secondary"
          className="rounded-md bg-muted px-3 py-1 text-sm font-medium text-primary"
        >
          ডায়াগনস্টিক প্রতিষ্ঠান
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
            : "DGHS রেজিস্ট্রি কোড: তথ্য নেই"}
        </p>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Star className="size-4 shrink-0" aria-hidden="true" />
          <span>এখনও রেটিং নেই · ০ রিভিউ</span>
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
        <LinkButton
          href={clinic.mapsUrl}
          variant="outline"
          size="lg"
          className="w-full"
          target="_blank"
          rel="noreferrer"
        >
          মানচিত্রে পথ
        </LinkButton>
      </div>
    </article>
  )
}
