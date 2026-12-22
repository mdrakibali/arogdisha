import { ContributionSubmissionSchema } from "@arogdisha/contracts"

import {
  newContributionFields,
  type NewContributionCategory,
} from "@/constants/contribution-fields.constant"

export function contributionInput(
  category: NewContributionCategory,
  values: Record<string, string>,
) {
  const proposedPayload: Record<string, unknown> = Object.fromEntries(
    newContributionFields[category].flatMap((field) => {
      const value = values[field]?.trim()
      if (!value) return []
      return [[field, field === "specialtyIds" ? [value] : value]]
    }),
  )
  applyContributionRows(proposedPayload, values)
  return ContributionSubmissionSchema.safeParse({
    category,
    sourceNote: values.sourceText,
    proposedPayload,
  })
}

export function applyContributionRows(
  proposedPayload: Record<string, unknown>,
  values: Record<string, string>,
) {
  const nestedFields = [
    ["chambers", values.chambers],
    ["services", values.services],
  ] as const
  for (const [field, value] of nestedFields) {
    if (!value) continue
    try {
      proposedPayload[field] = JSON.parse(
        value.length <= 24_000 ? value : "null",
      )
    } catch {
      proposedPayload[field] = null
    }
  }
}

export function submittedSchedule(formData: FormData) {
  const days = formData.getAll("slot.day")
  const starts = formData.getAll("slot.start")
  const ends = formData.getAll("slot.end")
  return days.slice(0, 22).map((weekday, index) => ({
    weekday,
    startTimeDhaka: starts[index],
    endTimeDhaka: ends[index],
    isActive: true,
  }))
}
