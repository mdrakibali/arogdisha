"use client"

import { useState } from "react"
import type { AdminSourceItemSchema } from "@arogdisha/contracts"
import type { z } from "zod"

import { FormCheckbox } from "@arogdisha/ui/components/common/form-checkbox"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"

const NEW_SOURCE = "new"

/** The source that an approved change will cite. Test prices require one. */
export function SubmissionSourceFields({
  sources,
  sourceNote,
  errors,
}: {
  errors?: Record<string, string>
  sources: z.output<typeof AdminSourceItemSchema>[]
  sourceNote?: string | null
}) {
  const [sourceId, setSourceId] = useState(NEW_SOURCE)
  return (
    <div className="space-y-4 border-b border-border pb-4">
      <FormSelect
        id="sub-source"
        name="sourceId"
        label="তথ্যসূত্র"
        value={sourceId}
        onValueChange={setSourceId}
        placeholder="যেমন: DGHS ওয়েবসাইট"
        error={errors?.sourceId}
        options={[
          { value: NEW_SOURCE, label: "নতুন উৎস লিখব" },
          ...sources.map(({ id, name }) => ({ value: id, label: name })),
        ]}
      />
      {sourceId === NEW_SOURCE ? (
        <FormInput
          id="sub-source-note"
          name="notes"
          error={errors?.notes}
          label="উৎসের বিবরণ"
          defaultValue={sourceNote ?? ""}
          placeholder="যেমন: ক্লিনিকে ফোন করে জানা, ২৫ ডিসেম্বর ২০২৬"
          hint="পরীক্ষার মূল্য অনুমোদনে উৎস লাগবে।"
        />
      ) : null}
      <FormCheckbox
        id="sub-mark-verified"
        name="markVerified"
        label="যাচাইকৃত হিসেবে প্রকাশ করুন"
        description="উৎস নিজে মিলিয়ে দেখলে টিক দিন। ফি ও মূল্যের অঙ্ক শুধু যাচাইকৃত হলেই ওয়েবসাইটে দেখা যায়।"
      />
    </div>
  )
}
