import {
  Building2,
  Droplets,
  type LucideIcon,
  Microscope,
  Pill,
} from "lucide-react"
import type { PublicFacilityListItem } from "@arogdisha/contracts"

const ICONS: Record<PublicFacilityListItem["facilityType"], LucideIcon> = {
  hospital: Building2,
  clinic_diagnostic: Microscope,
  blood_bank: Droplets,
  pharmacy: Pill,
}

export function FacilityIcon({
  type,
  className,
}: {
  readonly type: PublicFacilityListItem["facilityType"]
  readonly className?: string
}) {
  const Icon = ICONS[type]
  return <Icon className={className} aria-hidden="true" />
}
