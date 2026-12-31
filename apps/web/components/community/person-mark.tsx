import { UserRound } from "lucide-react"
import { cn } from "cn"

import { HIDDEN_AUTHORS } from "@/lib/community"
import { personInitials } from "@/lib/person-initials"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@arogdisha/ui/components/ui/avatar"

/** Google photo, initials, or a plain figure when the name is held back. */
export function PersonMark({
  name,
  image,
  className,
}: {
  readonly name: string | null
  readonly image?: string | null
  readonly className?: string
}) {
  const hidden = !name || HIDDEN_AUTHORS.has(name)
  if (!hidden && image) {
    return (
      <Avatar className={cn("size-10 text-sm", className)} aria-hidden="true">
        <AvatarImage src={image} alt="" referrerPolicy="no-referrer" />
        <AvatarFallback className="bg-primary text-[length:inherit] font-semibold text-primary-foreground">
          {personInitials(name)}
        </AvatarFallback>
      </Avatar>
    )
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground",
        className,
      )}
    >
      {!hidden ? personInitials(name) : <UserRound className="size-1/2" />}
    </span>
  )
}
