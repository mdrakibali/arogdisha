import {
  CONTRIBUTION_FIELD_LABELS,
  WEEKDAY_LABEL_BN,
  WeekdaySchema,
} from "@arogdisha/contracts"
import type { AdminContributionDetailSchema } from "@arogdisha/contracts/validators/community"
import { geoPointFromMapsUrl } from "@arogdisha/utils"
import type { z } from "zod"

import { ADMIN_AREA_FILTER_OPTIONS } from "@/constants/navigation.constant"
import { MapPointPreview } from "@/components/submissions/map-point-preview"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"

const extraLabels = {
  chambers: "চেম্বার",
  services: "সেবা ও ফি",
  facilityId: "প্রতিষ্ঠান",
  serviceName: "সেবার নাম",
  price: "মূল্য",
  unit: "একক",
  method: "পদ্ধতি",
  evidence: "প্রমাণ",
  weekday: "বার",
  startTimeDhaka: "শুরু",
  endTimeDhaka: "শেষ",
  isActive: "চালু",
}
const labels = new Map(
  Object.entries({ ...extraLabels, ...CONTRIBUTION_FIELD_LABELS }),
)
const fieldLabel = (field: string) => labels.get(field) ?? field

type FieldValueProps = {
  field: string
  value: unknown
  names: Readonly<Record<string, string>>
}

function FieldValue({ field, value, names }: FieldValueProps) {
  if (value === undefined || value === null || value === "")
    return <span className="text-muted-foreground">তথ্য নেই</span>
  if (typeof value === "boolean") return value ? "হ্যাঁ" : "না"
  if (Array.isArray(value))
    return value.length ? (
      <ul className="space-y-1.5">
        {value.map((item, index) => (
          <li key={index}>
            <FieldValue field={field} value={item} names={names} />
          </li>
        ))}
      </ul>
    ) : (
      <span className="text-muted-foreground">তথ্য নেই</span>
    )
  if (typeof value === "object")
    return (
      <dl className="space-y-0.5 rounded-md border border-border bg-background px-3 py-2">
        {Object.entries(value).map(([key, item]) => (
          <div key={key} className="flex flex-wrap gap-x-2">
            <dt className="text-muted-foreground">{fieldLabel(key)}:</dt>
            <dd className="min-w-0">
              <FieldValue field={key} value={item} names={names} />
            </dd>
          </div>
        ))}
      </dl>
    )
  const text = String(value)
  if (field === "googleMapsUrl" && geoPointFromMapsUrl(text))
    return <MapPointPreview url={text} />
  if (names[text]) return names[text]
  if (field === "upazilaSlug")
    return (
      ADMIN_AREA_FILTER_OPTIONS.find((option) => option.value === text)
        ?.label ?? text
    )
  const weekday = WeekdaySchema.safeParse(text)
  if (field === "weekday" && weekday.success)
    return WEEKDAY_LABEL_BN[weekday.data]
  return text
}

export function SubmissionEvidence({
  submission,
  recordNames,
}: {
  submission: z.output<typeof AdminContributionDetailSchema>
  recordNames: Readonly<Record<string, string>>
}) {
  const current = submission.currentValues
  const proposed = Object.entries(submission.proposedPayload ?? {})
  return (
    <div className="space-y-4">
      {submission.conflict ? (
        <FormAlert
          variant="error"
          message="জমা দেওয়ার পর মূল রেকর্ড বদলে গেছে। অনুমোদনের আগে সংশোধন চাইতে হবে।"
        />
      ) : null}

      <div className="overflow-hidden rounded-lg border border-border">
        {proposed.map(([field, value]) => (
          <div
            key={field}
            className="grid gap-2 border-b border-border p-3 text-sm last:border-b-0 sm:grid-cols-[9rem_1fr] sm:text-base"
          >
            <p className="font-semibold text-primary">{fieldLabel(field)}</p>
            <div className="min-w-0 space-y-1.5 break-words">
              {current ? (
                <div className="rounded-md bg-muted px-3 py-2 text-muted-foreground">
                  <span className="block text-xs font-medium">এখন আছে</span>
                  <FieldValue
                    field={field}
                    value={current[field]}
                    names={recordNames}
                  />
                </div>
              ) : null}
              <div className="rounded-md bg-accent px-3 py-2 text-primary">
                <span className="block text-xs font-medium">
                  {current ? "বদলে হবে" : "জমা দিয়েছেন"}
                </span>
                <FieldValue field={field} value={value} names={recordNames} />
              </div>
            </div>
          </div>
        ))}
        {proposed.length === 0 ? (
          <p className="p-3 text-sm text-muted-foreground">
            প্রস্তাবিত কোনো তথ্য নেই।
          </p>
        ) : null}
      </div>

      <dl className="space-y-1 text-sm">
        <div className="flex flex-wrap gap-x-2">
          <dt className="text-muted-foreground">কোথা থেকে জেনেছেন:</dt>
          <dd className="font-medium text-foreground">
            {submission.sourceNote ?? "উৎস লেখেননি"}
          </dd>
        </div>
        {submission.targetName ? (
          <div className="flex flex-wrap gap-x-2">
            <dt className="text-muted-foreground">যে রেকর্ড বদলাবে:</dt>
            <dd className="font-medium text-foreground">
              {submission.targetName}
            </dd>
          </div>
        ) : null}
      </dl>
    </div>
  )
}
