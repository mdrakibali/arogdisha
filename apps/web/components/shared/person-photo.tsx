import { cn } from "cn"

import { personInitials } from "@/lib/person-initials"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@arogdisha/ui/components/ui/avatar"

/** A Google profile photo, or initials while it loads and when there is none. */
export function PersonPhoto({
  name,
  image,
  className,
}: {
  readonly name: string
  readonly image: string | null | undefined
  readonly className?: string
}) {
  return (
    <Avatar className={cn("size-10 text-sm", className)} aria-hidden="true">
      {image ? (
        // Google refuses some photo requests that name the page.
        <AvatarImage src={image} alt="" referrerPolicy="no-referrer" />
      ) : null}
      <AvatarFallback className="bg-accent text-[length:inherit] font-bold text-primary">
        {personInitials(name)}
      </AvatarFallback>
    </Avatar>
  )
}
