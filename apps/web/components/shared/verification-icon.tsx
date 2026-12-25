import { Clock, ShieldCheck } from "lucide-react"
import type { PublicFacilityDetail } from "@arogdisha/contracts"

/** The shield is reserved for verified records, so waiting ones never look checked. */
export function VerificationIcon({
  status,
}: {
  status: PublicFacilityDetail["verificationStatus"]
}) {
  return status === "VERIFIED" ? (
    <ShieldCheck className="size-3.5 text-action" aria-hidden="true" />
  ) : (
    <Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />
  )
}
