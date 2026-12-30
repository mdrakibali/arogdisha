"use client"

import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import type { ChamberFacilityOption } from "@/types/admin.type"
import { toBengaliNumber } from "@arogdisha/utils"
import { DoctorChamberFields } from "@/components/doctors/doctor-chamber-fields"

export function DoctorNewChambers({
  facilities,
  errors,
}: {
  errors?: Record<string, string>
  facilities: readonly ChamberFacilityOption[]
}) {
  const [newChambers, setNewChambers] = useState(["initial"])
  return (
    <section aria-labelledby="new-chambers-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="new-chambers-heading"
            className="text-xl font-bold text-primary"
          >
            চেম্বারসমূহ
          </h2>
          <p className="text-sm text-muted-foreground">
            প্রতিটি চেম্বার স্বাধীনভাবে সংরক্ষিত হয়; সময়সূচিতে ওভারল্যাপ থাকবে না।
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5 text-primary"
          disabled={newChambers.length === 12}
          onClick={() =>
            setNewChambers((rows) => [...rows, crypto.randomUUID()])
          }
        >
          <Plus className="size-4" aria-hidden="true" /> আরেকটি চেম্বার যোগ করুন
        </Button>
      </div>
      {newChambers.map((id, index) => (
        <div
          key={id}
          className="space-y-4 rounded-xl border border-border bg-card p-6"
        >
          <input type="hidden" name="rowId" value={id} />
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h3 className="text-lg font-bold text-primary">
                চেম্বার {toBengaliNumber(index + 1)}
              </h3>
              <Badge variant="secondary" className="bg-accent text-primary">
                {index === 0 ? "প্রাথমিক" : "অতিরিক্ত"}
              </Badge>
            </div>
            {newChambers.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="চেম্বার সরান"
                onClick={() =>
                  setNewChambers((rows) => rows.filter((row) => row !== id))
                }
              >
                <Trash2 className="size-4 text-destructive" />
              </Button>
            )}
          </div>
          <DoctorChamberFields
            index={index}
            fieldPrefix={`${id}.`}
            errors={errors}
            facilities={facilities}
          />
        </div>
      ))}
    </section>
  )
}
