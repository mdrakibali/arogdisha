import type { AdminContributionDetailSchema } from "@arogdisha/contracts/validators/community"
import type { z } from "zod"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"

function fieldText(value: unknown) {
  if (value === undefined || value === null) return "—"
  return typeof value === "string" ? value : JSON.stringify(value)
}

export function SubmissionEvidence({
  submission,
}: {
  submission: z.output<typeof AdminContributionDetailSchema>
}) {
  return (
    <>
      <FormInput
        id="sub-type"
        name="entityType"
        label="জমা দেওয়া তথ্যের ধরন"
        readOnly
        defaultValue={submission.category}
      />

      <FormTextarea
        id="sub-evidence"
        name="redactedText"
        label="প্রস্তাবিত পরিবর্তন ও প্রমাণ"
        readOnly
        rows={7}
        defaultValue={
          submission.proposedPayload
            ? JSON.stringify(submission.proposedPayload, null, 2)
            : ""
        }
      />

      {submission.currentValues && submission.proposedPayload && (
        <dl className="divide-y divide-border rounded-lg border border-border px-3 text-sm">
          {Object.entries(submission.proposedPayload).map(
            ([field, proposed]) => (
              <div key={field} className="grid gap-1 py-2">
                <dt className="font-semibold text-primary">{field}</dt>
                <dd className="grid gap-2 break-all sm:grid-cols-2">
                  <span>
                    বর্তমান · {fieldText(submission.currentValues?.[field])}
                  </span>
                  <span>প্রস্তাবিত · {fieldText(proposed)}</span>
                </dd>
              </div>
            ),
          )}
        </dl>
      )}
      {submission.conflict && (
        <FormAlert
          variant="error"
          message="মূল রেকর্ড পরিবর্তিত হয়েছে। অনুমোদনের আগে সংশোধন চাইতে হবে।"
        />
      )}
      <p className="text-sm text-muted-foreground">
        প্রস্তাবের ভিত্তি সংস্করণ {submission.baseVersion ?? "—"} · বর্তমান সংস্করণ{" "}
        {submission.currentTargetVersion ?? "—"}
      </p>
      {submission.sourceNote && (
        <p className="text-sm text-muted-foreground">{submission.sourceNote}</p>
      )}
      <FormInput
        id="sub-duplicate"
        name="duplicateCheck"
        label="বিদ্যমান রেকর্ড"
        readOnly
        defaultValue={submission.targetName ?? submission.targetEntityId ?? "—"}
      />
    </>
  )
}
