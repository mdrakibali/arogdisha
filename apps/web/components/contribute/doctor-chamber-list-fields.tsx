"use client"

import { useState } from "react"
import type { ContributionChamberSchema } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"
import type { z } from "zod"

import { DoctorChamberFields } from "@/components/contribute/doctor-chamber-fields"
import type { DoctorChamberDraft, SelectOption } from "@/types/contribute.type"
import { Button } from "@arogdisha/ui/components/ui/button"
import type { FormFieldErrors } from "@arogdisha/ui/types/form.type"

type Chamber = z.output<typeof ContributionChamberSchema>
type Draft = DoctorChamberDraft & { originalSlots?: Chamber["slots"] }

const newChamber = (id: string): Draft => ({
  id,
  facilityId: "",
  weekdays: [],
  startTime: "",
  endTime: "",
  serialPhone: "",
  visitFee: "",
  effectiveNote: "",
})

export function DoctorChamberListFields({
  facilities,
  initial,
  errors,
}: {
  facilities: readonly SelectOption[]
  initial?: readonly Chamber[]
  errors?: FormFieldErrors
}) {
  const [chambers, setChambers] = useState<Draft[]>(() =>
    initial?.length
      ? initial.map((row, index) => ({
          ...newChamber(`chamber-${index}`),
          facilityId: row.facilityId,
          weekdays: [
            ...new Set(
              row.slots
                .filter((slot) => slot.isActive)
                .map((slot) => slot.weekday),
            ),
          ],
          startTime: row.slots[0]?.startTimeDhaka.slice(0, 5) ?? "",
          endTime: row.slots[0]?.endTimeDhaka.slice(0, 5) ?? "",
          serialPhone: row.serialPhone ?? "",
          visitFee: row.visitFeeBdt ?? "",
          effectiveNote: row.evidence ?? "",
          originalSlots: row.slots,
        }))
      : [newChamber("chamber-initial")],
  )

  function onUpdate(id: string, patch: Partial<DoctorChamberDraft>) {
    setChambers((rows) =>
      rows.map((row) =>
        row.id === id
          ? {
              ...row,
              ...patch,
              originalSlots:
                "weekdays" in patch ||
                "startTime" in patch ||
                "endTime" in patch
                  ? undefined
                  : row.originalSlots,
            }
          : row,
      ),
    )
  }

  const filled = chambers.filter(
    (row) =>
      row.facilityId ||
      row.weekdays.length ||
      row.startTime ||
      row.endTime ||
      row.serialPhone.trim() ||
      row.visitFee.trim() ||
      row.effectiveNote.trim(),
  )
  const payload = filled.map((row) => ({
    facilityId: row.facilityId,
    serialPhone: row.serialPhone.trim() || undefined,
    visitFeeBdt: row.visitFee.trim() || null,
    evidence: row.effectiveNote.trim() || undefined,
    slots:
      row.originalSlots ??
      // A time without a day is sent, so the server can point it out.
      (row.weekdays.length || !(row.startTime || row.endTime)
        ? row.weekdays
        : [""]
      ).map((weekday) => ({
        weekday,
        startTimeDhaka: row.startTime,
        endTimeDhaka: row.endTime,
        isActive: true,
      })),
  }))
  return (
    <div className="space-y-4 rounded-xl border border-border bg-muted/60 p-4 sm:p-5">
      <input type="hidden" name="chambers" value={JSON.stringify(payload)} />
      <input
        type="hidden"
        name="chamberKeys"
        value={filled.map((row) => row.id).join(",")}
      />
      <p className="text-sm text-muted-foreground">
        চেম্বারের যতটুকু জানেন, ততটুকু দিন। কিছু না জানলে এই অংশ খালি রাখুন।
      </p>
      {chambers.map((chamber, index) => (
        <div
          key={chamber.id}
          className="space-y-3.5 rounded-lg border border-border bg-background p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-primary sm:text-xl">
              চেম্বার {toBengaliNumber(index + 1)}
            </h2>
            {chambers.length > 1 || filled.length ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  setChambers((rows) => {
                    const rest = rows.filter((row) => row.id !== chamber.id)
                    return rest.length
                      ? rest
                      : [newChamber(crypto.randomUUID())]
                  })
                }
                className="text-destructive hover:text-destructive"
              >
                মুছুন
              </Button>
            ) : null}
          </div>

          <DoctorChamberFields
            chamber={chamber}
            facilities={facilities}
            errorOf={(field) => errors?.[`chambers.${chamber.id}.${field}`]}
            onUpdate={(patch) => onUpdate(chamber.id, patch)}
          />
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        size="lg"
        disabled={chambers.length >= 12}
        onClick={() =>
          setChambers((rows) => [...rows, newChamber(crypto.randomUUID())])
        }
        className="w-full text-base font-semibold text-primary sm:w-fit"
      >
        + আরও চেম্বার যোগ করুন
      </Button>
    </div>
  )
}
