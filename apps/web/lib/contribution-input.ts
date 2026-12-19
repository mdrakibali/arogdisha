import { ContributionSubmissionSchema } from "@arogdisha/contracts"

import {
  newContributionFields,
  type NewContributionCategory,
} from "@/constants/contribution-fields.constant"

export function contributionInput(
  category: NewContributionCategory,
  values: Record<string, string>,
) {
  const proposedPayload = Object.fromEntries(
    newContributionFields[category].flatMap((field) => {
      const value = values[field]?.trim()
      if (!value) return []
      return [[field, field === "specialtyIds" ? [value] : value]]
    }),
  )
  return ContributionSubmissionSchema.safeParse({
    category,
    sourceNote: values.sourceText,
    proposedPayload,
  })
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
