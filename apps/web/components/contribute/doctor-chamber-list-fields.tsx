"use client"

import { useState } from "react"
import {
  WEEKDAY_LABEL_BN,
  WeekdaySchema,
  ContributionChamberSchema,
} from "@arogdisha/contracts"
import type { z } from "zod"
import { toggleFilterValue } from "@/lib/filter-utils"
import type { DoctorChamberDraft, SelectOption } from "@/types/contribute.type"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { FormTimePicker } from "@arogdisha/ui/components/common/form-time-picker"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Checkbox } from "@arogdisha/ui/components/ui/checkbox"
import { FieldLegend, FieldSet } from "@arogdisha/ui/components/ui/field"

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
}: {
  facilities: readonly SelectOption[]
  initial?: readonly Chamber[]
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

  const payload = chambers.flatMap((row) => {
    if (
      !row.facilityId &&
      !row.weekdays.length &&
      !row.startTime &&
      !row.endTime &&
      !row.serialPhone &&
      !row.visitFee &&
      !row.effectiveNote
    )
      return []
    return [
      {
        facilityId: row.facilityId,
        serialPhone: row.serialPhone || undefined,
        visitFeeBdt: row.visitFee.trim() || null,
        evidence: row.effectiveNote || undefined,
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
      },
    ]
  })
  return (
    <div className="space-y-4 rounded-xl border border-border bg-muted/60 p-4 sm:p-5">
      <input type="hidden" name="chambers" value={JSON.stringify(payload)} />
      {chambers.map((chamber, index) => (
        <div
          key={chamber.id}
          className="space-y-3.5 rounded-lg border border-border bg-background p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-primary sm:text-xl">
              চেম্বার {index + 1}
            </h2>
            {chambers.length > 1 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  setChambers((rows) =>
                    rows.filter((row) => row.id !== chamber.id),
                  )
                }
                className="text-destructive hover:text-destructive"
              >
                মুছুন
              </Button>
            ) : null}
          </div>

          <FormSelect
            id={`${chamber.id}-facility`}
            name={`chambers[${index}].facilityId`}
            label="প্রতিষ্ঠান"
            placeholder="বিদ্যমান প্রতিষ্ঠান নির্বাচন করুন"
            options={facilities}
            value={chamber.facilityId}
            onValueChange={(value) =>
              onUpdate(chamber.id, { facilityId: value })
            }
          />

          <FieldSet className="space-y-2">
            <FieldLegend>সাপ্তাহিক দিন (জানা থাকলে)</FieldLegend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-7">
              {WeekdaySchema.options.map((day) => (
                <label
                  key={day}
                  className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  <Checkbox
                    checked={chamber.weekdays.includes(day)}
                    onCheckedChange={() =>
                      onUpdate(chamber.id, {
                        weekdays: toggleFilterValue(chamber.weekdays, day),
                      })
                    }
                  />
                  <span>{WEEKDAY_LABEL_BN[day]}</span>
                </label>
              ))}
            </div>
          </FieldSet>

          <div className="grid gap-3 sm:grid-cols-2">
            <FormTimePicker
              id={`${chamber.id}-start`}
              name={`chambers[${index}].startTime`}
              label="শুরুর সময়"
              value={chamber.startTime}
              onValueChange={(value) =>
                onUpdate(chamber.id, { startTime: value })
              }
            />

            <FormTimePicker
              id={`${chamber.id}-end`}
              name={`chambers[${index}].endTime`}
              label="শেষ সময়"
              value={chamber.endTime}
              onValueChange={(value) =>
                onUpdate(chamber.id, { endTime: value })
              }
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <FormInput
              id={`${chamber.id}-phone`}
              name={`chambers[${index}].serialPhone`}
              label="সিরিয়াল ফোন"
              value={chamber.serialPhone}
              onChange={(event) =>
                onUpdate(chamber.id, { serialPhone: event.target.value })
              }
              placeholder="প্রকাশিত ফোন নম্বর"
            />

            <FormInput
              id={`${chamber.id}-fee`}
              name={`chambers[${index}].visitFee`}
              label="ভিজিট ফি (৳)"
              value={chamber.visitFee}
              onChange={(event) =>
                onUpdate(chamber.id, { visitFee: event.target.value })
              }
              placeholder="প্রকাশিত ফি / জানা নেই"
            />
          </div>

          <FormInput
            id={`${chamber.id}-effective`}
            name={`chambers[${index}].effectiveNote`}
            label="কার্যকর তারিখ ও তথ্যের উৎস"
            value={chamber.effectiveNote}
            onChange={(event) =>
              onUpdate(chamber.id, { effectiveNote: event.target.value })
            }
            placeholder="নোটিশ বা অফিশিয়াল লিংক"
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
        className="w-full text-base font-semibold text-primary"
      >
        + আরও চেম্বার যোগ করুন
      </Button>
    </div>
  )
}
