"use client"

import type { PublicFacilityListItem } from "@arogdisha/contracts"
import { cn } from "cn"

export type FacilityTypeFilter = PublicFacilityListItem["facilityType"] | "all"

const OPTIONS: readonly { value: FacilityTypeFilter; label: string }[] = [
  { value: "all", label: "সব" },
  { value: "hospital", label: "হাসপাতাল" },
  { value: "clinic_diagnostic", label: "ক্লিনিক ও ডায়াগনস্টিক" },
  { value: "pharmacy", label: "ফার্মেসি" },
  { value: "blood_bank", label: "ব্লাড ব্যাংক" },
]

/** The kind named in an address, or all of them. */
export const facilityTypeOf = (value: string | undefined) =>
  OPTIONS.find((option) => option.value === value)?.value ?? "all"

export function FacilityTypeChips({
  value,
  onChange,
  className,
}: {
  readonly value: FacilityTypeFilter
  readonly onChange: (value: FacilityTypeFilter) => void
  readonly className?: string
}) {
  return (
    <div
      role="group"
      aria-label="সেবার ধরন"
      className={cn("flex gap-2", className)}
    >
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "min-h-11 shrink-0 cursor-pointer rounded-full border px-4 text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring",
            value === option.value
              ? "border-action bg-accent text-primary"
              : "border-border bg-background text-muted-foreground hover:border-action/40 hover:text-primary",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
