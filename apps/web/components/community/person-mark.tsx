import { UserRound } from "lucide-react"
import { cn } from "cn"

import { HIDDEN_AUTHORS } from "@/lib/community"
import { personInitials } from "@/lib/person-initials"

/** Initials of the writer, or a plain figure when the name is held back. */
export function PersonMark({
  name,
  className,
}: {
  readonly name: string | null
  readonly className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground",
        className,
      )}
    >
      {name && !HIDDEN_AUTHORS.has(name) ? (
        personInitials(name)
      ) : (
        <UserRound className="size-1/2" />
      )}
    </span>
  )
}
