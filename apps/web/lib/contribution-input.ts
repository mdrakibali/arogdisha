import { ContributionSubmissionSchema } from "@arogdisha/contracts"
import { toLatinDigits } from "@arogdisha/utils"
import { config } from "zod"
import { bn } from "zod/locales"

import {
  newContributionFields,
  type NewContributionCategory,
} from "@/constants/contribution-fields.constant"

// Default validation messages reach the form, so they must be in Bangla.
config(bn())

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
    proposedPayload: latinDigitFields(proposedPayload),
  })
}

/** Phone numbers, fees and codes may be typed with Bangla digits. */
export function latinDigitFields(
  payload: Record<string, unknown>,
): Record<string, unknown> {
  const convert = (key: string, value: unknown): unknown => {
    if (Array.isArray(value)) return value.map((item) => convert(key, item))
    if (value && typeof value === "object")
      return latinDigitFields(Object.fromEntries(Object.entries(value)))
    return typeof value === "string" &&
      /phone|bdt$|^bmdc|^dghs|^license/i.test(key)
      ? toLatinDigits(value)
      : value
  }
  return Object.fromEntries(
    Object.entries(payload).map(([key, value]) => [key, convert(key, value)]),
  )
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
