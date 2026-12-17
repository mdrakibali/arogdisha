"use client"

import { Trash2 } from "lucide-react"

import type { DoctorChamberEditorCardProps } from "@/types/admin.type"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormTimePicker } from "@arogdisha/ui/components/common/form-time-picker"
import { ImageUploadDropzone } from "@arogdisha/ui/components/common/image-upload-dropzone"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"

export function DoctorChamberEditorCard({
  chamber,
  index,
  canRemove,
  onRemove,
}: DoctorChamberEditorCardProps) {
  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h3 className="text-lg font-bold text-primary">চেম্বার {index + 1}</h3>
          <Badge
            variant="secondary"
            className={
              chamber.isPrimary
                ? "bg-accent text-primary"
                : "bg-muted text-muted-foreground"
            }
          >
            {chamber.isPrimary ? "প্রাথমিক" : "অতিরিক্ত"}
          </Badge>
        </div>
        {canRemove ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="চেম্বার সরান"
            onClick={() => onRemove(chamber.id)}
          >
            <Trash2 className="size-4 text-destructive" />
          </Button>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormInput
          id={`${chamber.id}-facility`}
          name={`chamber_${index}_facility`}
          label="প্রতিষ্ঠান / চেম্বার"
          defaultValue={chamber.facilityName}
          placeholder="যেমন: সেবা হাসপাতাল এন্ড ডায়াগনস্টিক"
        />
        <FormInput
          id={`${chamber.id}-days`}
          name={`chamber_${index}_days`}
          label="বারসমূহ"
          defaultValue={chamber.days}
          placeholder="যেমন: শনি–বৃহস্পতি"
        />
        <FormTimePicker
          id={`${chamber.id}-start`}
          name={`chamber_${index}_start`}
          label="শুরুর সময়"
          defaultValue={chamber.startTime}
        />
        <FormTimePicker
          id={`${chamber.id}-end`}
          name={`chamber_${index}_end`}
          label="শেষের সময়"
          defaultValue={chamber.endTime}
        />
        <FormInput
          id={`${chamber.id}-fee`}
          name={`chamber_${index}_fee`}
          label="ভিজিট ফি / সিরিয়াল ফোন"
          defaultValue={chamber.feeAndPhone}
          placeholder="প্রকাশিত ফি ও যোগাযোগ"
        />
        <FormInput
          id={`${chamber.id}-source`}
          name={`chamber_${index}_source`}
          label="কার্যকর তারিখ ও উৎস"
          defaultValue={chamber.sourceAndDate}
          placeholder="সময়সূচির উৎস ও তারিখ"
        />
      </div>

      <ImageUploadDropzone
        id={`${chamber.id}-photos`}
        name={`chamber_${index}_photos`}
        label="এই চেম্বারের ছবি (ঐচ্ছিক, একাধিক)"
        hint="চেম্বার বা সাইনবোর্ডের একাধিক ছবি (সর্বোচ্চ ৪টি)"
        multiple
        maxFiles={4}
      />
    </div>
  )
}
