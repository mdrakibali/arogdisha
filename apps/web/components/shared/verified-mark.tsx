import { Clock, ShieldCheck } from "lucide-react"
import type { PublicFacilityDetail } from "@arogdisha/contracts"
import { cn } from "cn"

import { verificationLabel } from "@/lib/public-display"

/** Marks a checked record. A record that still waits simply carries no mark. */
export function VerifiedMark({
  status,
  className,
}: {
  readonly status: PublicFacilityDetail["verificationStatus"]
  readonly className?: string
}) {
  const label = verificationLabel(status)
  if (!label) return null
  const Icon = status === "VERIFIED" ? ShieldCheck : Clock
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1 text-sm font-medium",
        status === "VERIFIED" ? "text-action" : "text-muted-foreground",
        className,
      )}
    >
      <Icon className="size-4" aria-hidden="true" />
      {label}
    </span>
  )
}
