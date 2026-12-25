import Image from "next/image"
import { cn } from "cn"

import { publicMediaUrl } from "@/lib/api-configuration"
import { personInitials } from "@/lib/person-initials"

type DoctorAvatarProps = {
  readonly name: string
  readonly imageUrl?: string | null
  readonly imageAlt?: string | null
  readonly className?: string
}

/** The doctor's published photo, or their initials when there is none. */
export function DoctorAvatar({
  name,
  imageUrl,
  imageAlt,
  className,
}: DoctorAvatarProps) {
  const photo = publicMediaUrl(imageUrl)
  return (
    <div
      className={cn(
        "relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-accent text-xl font-bold text-primary",
        className,
      )}
    >
      {photo ? (
        <Image
          src={photo}
          alt={imageAlt ?? name}
          fill
          sizes="176px"
          unoptimized
          className="object-cover object-top"
        />
      ) : (
        <span aria-hidden="true">{personInitials(name)}</span>
      )}
    </div>
  )
}
