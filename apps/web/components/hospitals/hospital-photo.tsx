import Image from "next/image"

import type { PublicFacilityListItem } from "@arogdisha/contracts"
import { LICENSED_HOSPITAL_PHOTOS } from "@/constants/hospital.constant"
import { publicMediaUrl } from "@/lib/api-configuration"
import { cn } from "cn"

type HospitalPhotoProps = {
  readonly hospital: Pick<PublicFacilityListItem, "name" | "slug" | "imageUrl">
  readonly className?: string
  readonly sizes: string
  readonly priority?: boolean
}

/** The uploaded photo, else a licensed photo with its credit, else a drawing. */
export function HospitalPhoto({
  hospital,
  className,
  sizes,
  priority,
}: HospitalPhotoProps) {
  const uploaded = publicMediaUrl(hospital.imageUrl)
  const licensed = uploaded
    ? undefined
    : LICENSED_HOSPITAL_PHOTOS[hospital.slug]
  return (
    <figure className="space-y-1.5">
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-xl border border-border bg-accent",
          className,
        )}
      >
        <Image
          src={uploaded ?? licensed?.src ?? "/illustrations/place-hospital.svg"}
          alt={uploaded ? hospital.name : (licensed?.alt ?? "")}
          fill
          unoptimized
          priority={priority}
          sizes={sizes}
          className="object-cover"
        />
      </div>
      {licensed ? (
        <figcaption className="text-xs text-muted-foreground">
          <a
            href={licensed.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-2 hover:text-primary hover:underline"
          >
            {licensed.credit}
          </a>
        </figcaption>
      ) : null}
    </figure>
  )
}
