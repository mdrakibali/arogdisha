"use client"

import { Trash2 } from "lucide-react"
import type { AdminChamberItem } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"

import { DoctorChamberFields } from "@/components/doctors/doctor-chamber-fields"
import type { ChamberFacilityOption } from "@/types/admin.type"
import { saveChamber } from "@/actions/doctor.action"
import { useAdminForm } from "@/lib/use-admin-form"

export function DoctorChamberEditorCard({
  chamber,
  doctorId,
  index,
  onRemove,
  facilities,
}: {
  facilities: readonly ChamberFacilityOption[]
  chamber?: AdminChamberItem
  doctorId: string
  index: number
  onRemove?: () => void
}) {
  const { state, pending, pendingValue, formProps } = useAdminForm(
    saveChamber.bind(null, doctorId, chamber?.id),
  )
  if (!chamber && state.savedId) return null

  return (
    <form
      {...formProps}
      className="space-y-4 rounded-xl border border-border bg-card p-6"
    >
      <input type="hidden" name="version" value={chamber?.version ?? ""} />
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h3 className="text-lg font-bold text-primary">
            চেম্বার {toBengaliNumber(index + 1)}
          </h3>
          <Badge
            variant="secondary"
            className={
              chamber?.isPrimary
                ? "bg-accent text-primary"
                : "bg-muted text-muted-foreground"
            }
          >
            {chamber?.isPrimary
              ? "প্রাথমিক"
              : chamber?.isActive === false
                ? "নিষ্ক্রিয়"
                : "অতিরিক্ত"}
          </Badge>
        </div>
        {onRemove && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="চেম্বার সরান"
            onClick={onRemove}
          >
            <Trash2 className="size-4 text-destructive" />
          </Button>
        )}
      </div>
      {state.message && (
        <FormAlert
          variant={state.status === "error" ? "error" : "success"}
          message={state.message}
        />
      )}
      <DoctorChamberFields
        key={chamber?.version}
        chamber={chamber}
        index={index}
        fieldPrefix=""
        facilities={facilities}
        errors={state.errors}
      />
      <div className="flex flex-wrap gap-2">
        <SubmitButton
          pending={pendingValue === ""}
          disabled={pending}
          label="চেম্বার সংরক্ষণ করুন"
          pendingLabel="সংরক্ষণ হচ্ছে..."
        />
        {chamber?.isActive && (
          <SubmitButton
            name="chamberIntent"
            value="deactivate"
            pending={pendingValue === "deactivate"}
            disabled={pending}
            variant="outline"
            label="চেম্বার নিষ্ক্রিয় করুন"
            pendingLabel="সংরক্ষণ হচ্ছে..."
          />
        )}
      </div>
    </form>
  )
}
