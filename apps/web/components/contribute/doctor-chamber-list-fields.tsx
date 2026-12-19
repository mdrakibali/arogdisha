"use client"

import { ImageUploadDropzone } from "@arogdisha/ui/components/common/image-upload-dropzone"
import { toggleFilterValue } from "@/lib/filter-utils"
import {
  CHAMBER_FACILITY_OPTIONS,
  WEEKDAY_OPTIONS,
} from "@/mocks/contribute.mock"
import type { DoctorChamberDraft } from "@/types/contribute.type"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Checkbox } from "@arogdisha/ui/components/ui/checkbox"
import { Label } from "@arogdisha/ui/components/ui/label"

type DoctorChamberListFieldsProps = {
  readonly chambers: readonly DoctorChamberDraft[]
  readonly onAdd: () => void
  readonly onRemove: (id: string) => void
  readonly onUpdate: (
    id: string,
    patch: Partial<Omit<DoctorChamberDraft, "id">>,
  ) => void
}

export function DoctorChamberListFields({
  chambers,
  onAdd,
  onRemove,
  onUpdate,
}: DoctorChamberListFieldsProps) {
  return (
    <div className="space-y-4 rounded-xl border border-border bg-muted/60 p-4 sm:p-5">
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
                onClick={() => onRemove(chamber.id)}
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
            options={CHAMBER_FACILITY_OPTIONS}
            value={chamber.facilityId}
            onValueChange={(value) =>
              onUpdate(chamber.id, { facilityId: value })
            }
          />

          <div className="space-y-2">
            <Label>সাপ্তাহিক দিন</Label>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-7">
              {WEEKDAY_OPTIONS.map((day) => (
                <label
                  key={day.value}
                  className="flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-sm font-medium text-foreground"
                >
                  <Checkbox
                    checked={chamber.weekdays.includes(day.value)}
                    onCheckedChange={() =>
                      onUpdate(chamber.id, {
                        weekdays: toggleFilterValue(
                          chamber.weekdays,
                          day.value,
                        ),
                      })
                    }
                  />
                  <span>{day.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <FormInput
              id={`${chamber.id}-start`}
              name={`chambers[${index}].startTime`}
              label="শুরুর সময়"
              value={chamber.startTime}
              onChange={(event) =>
                onUpdate(chamber.id, { startTime: event.target.value })
              }
              placeholder="সময় নির্বাচন"
            />

            <FormInput
              id={`${chamber.id}-end`}
              name={`chambers[${index}].endTime`}
              label="শেষ সময়"
              value={chamber.endTime}
              onChange={(event) =>
                onUpdate(chamber.id, { endTime: event.target.value })
              }
              placeholder="সময় নির্বাচন"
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

          <ImageUploadDropzone
            id={`${chamber.id}-photos`}
            name={`chambers[${index}].photos`}
            label="এই চেম্বারের ছবি (ঐচ্ছিক, একাধিক)"
            hint="চেম্বারের সাইনবোর্ড বা ভেতরের পরিবেশের একাধিক ছবি (সর্বোচ্চ ৪টি)"
            multiple
            maxFiles={4}
          />
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        size="lg"
        onClick={onAdd}
        className="w-full text-base font-semibold text-primary"
      >
        + আরও চেম্বার যোগ করুন
      </Button>
    </div>
  )
}
