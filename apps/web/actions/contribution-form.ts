import { NewContributionPayloadSchemas } from "@arogdisha/contracts"
import { toLatinDigits } from "@arogdisha/utils"
import type { z } from "zod"

import { FIELD_GUIDE } from "@/components/contribute/field-guide"
import type { submittedSchedule } from "@/lib/contribution-input"
import type { NewContributionCategory } from "@/constants/contribution-fields.constant"

export type FieldErrors = Record<string, string[]>
type Submitted = Readonly<Partial<Record<string, string>>>
type RowKeys = Readonly<Partial<Record<string, readonly string[]>>>
type Checked = { error?: z.ZodError }

export const FIX_FIELDS_MESSAGE =
  "যে ঘরগুলোর নিচে বার্তা আছে, সেগুলো ঠিক করে আবার জমা দিন।"
export const NOTHING_CHANGED_MESSAGE =
  "কোনো তথ্য বদলানো হয়নি। যেটি ভুল বা খালি আছে, সেটি ঠিক করে জমা দিন।"

const ERROR_TEXT: Partial<Record<string, string>> = {
  ...Object.fromEntries(
    Object.entries(FIELD_GUIDE).map(([field, { error }]) => [field, error]),
  ),
  serviceName: "সেবা বা টেস্টের নাম লিখুন, অন্তত ২ অক্ষরের।",
  unit: "একক ৬০ অক্ষরের মধ্যে লিখুন।",
  evidence: "২৫০ অক্ষরের মধ্যে লিখুন।",
}

/** A textarea sends CRLF, but the published text holds LF. */
const cleanText = (value: string) => value.replace(/\r\n?/g, "\n").trim()

export function pickFields(
  raw: Submitted,
  fields: readonly string[],
  prefix = "",
): Submitted {
  return Object.fromEntries(
    fields.map((field) => [field, raw[`${prefix}${field}`]]),
  )
}

export function sourceErrors(name: string, note: string | undefined) {
  const length = note?.trim().length ?? 0
  const errors: FieldErrors = {}
  if (!length || length > 300)
    errors[name] = [
      "কোথা থেকে জেনেছেন, তা ৩০০ অক্ষরের মধ্যে লিখুন। যেমন: চেম্বারের সাইনবোর্ড।",
    ]
  return errors
}

function sameValue(field: string, left: string, right: string) {
  if (left === right) return true
  return (
    field.endsWith("Bdt") &&
    left !== "" &&
    right !== "" &&
    Number(toLatinDigits(left)) === Number(toLatinDigits(right))
  )
}

/** Only what differs from the published record. A cleared field becomes null. */
export function changedFields(
  fields: readonly string[],
  submitted: Submitted,
  published: Submitted,
) {
  const changes: Record<string, string | null> = {}
  for (const field of fields) {
    const text = submitted[field]
    if (text === undefined) continue
    const value = cleanText(text)
    if (!sameValue(field, value, cleanText(published[field] ?? "")))
      changes[field] = value || null
  }
  // A map point is stored together with its address, so the two travel together.
  const address = cleanText(submitted.address ?? published.address ?? "")
  if (changes.googleMapsUrl && address) changes.address = address
  const mapPoint = submitted.googleMapsUrl ?? published.googleMapsUrl
  if (changes.address && mapPoint) changes.googleMapsUrl ??= mapPoint
  return changes
}

export type ScheduleSlot = {
  weekday: string
  startTimeDhaka: string
  endTimeDhaka: string
}

/** The published times carry seconds and may come in another order. */
export function sameSchedule(
  submitted: ReturnType<typeof submittedSchedule>,
  published: readonly ScheduleSlot[],
) {
  const [left, right] = [submitted, published].map((slots) =>
    slots
      .map(({ weekday, startTimeDhaka, endTimeDhaka }) =>
        [
          weekday,
          String(startTimeDhaka).slice(0, 5),
          String(endTimeDhaka).slice(0, 5),
        ].join(" "),
      )
      .sort()
      .join(),
  )
  return left === right
}

/** Puts the submitted text over a proposal; an empty field leaves the proposal. */
export function editedProposal(
  current: Readonly<Record<string, unknown>>,
  fields: readonly string[],
  submitted: Submitted,
) {
  const proposal: Record<string, unknown> = { ...current }
  for (const field of fields) {
    const text = submitted[field]
    if (text === undefined) continue
    const value = cleanText(text)
    if (value) proposal[field] = field === "specialtyIds" ? [value] : value
    else if (fields.length === 1) proposal[field] = null
    else if (proposal[field] !== null) delete proposal[field]
  }
  return proposal
}

/**
 * One message for each field. A repeated row is named by the key its form gave
 * it, for example `chambers.<key>.facilityId`, so removing a row moves nothing.
 */
function issueErrors(
  issues: readonly Pick<z.core.$ZodIssue, "path" | "message">[],
  rowKeys: RowKeys,
) {
  const errors: FieldErrors = {}
  for (const { path, message } of issues) {
    const [field, row, column, , slotColumn] =
      path[0] === "proposedPayload" ? path.slice(1) : path
    const list = String(field ?? "form")
    if (typeof row !== "number") {
      errors[list] ??= [ERROR_TEXT[list] ?? message]
      continue
    }
    const key = `${list}.${rowKeys[list]?.[row] ?? row}`
    if (list === "slots") errors[key] ??= [message]
    else if (column === undefined || column === "slots")
      errors[`${key}.${slotColumn === "weekday" ? "weekdays" : "time"}`] ??= [
        message,
      ]
    else
      errors[`${key}.${String(column)}`] ??= [
        ERROR_TEXT[String(column)] ?? message,
      ]
  }
  return errors
}

/** The payload schema names the exact field; the submission only the list. */
export function payloadErrors(
  schema: z.ZodType,
  payload: unknown,
  submission: Checked,
  rowKeys: RowKeys = {},
) {
  const issues =
    schema.safeParse(payload).error?.issues ?? submission.error?.issues ?? []
  return issueErrors(issues, rowKeys)
}

export function newRecordErrors(
  category: NewContributionCategory,
  payload: Readonly<Record<string, unknown>>,
  raw: Submitted,
  submission: Checked,
) {
  const errors = payloadErrors(
    NewContributionPayloadSchemas[category],
    payload,
    submission,
    {
      chambers: raw.chamberKeys?.split(","),
      services: raw.serviceKeys?.split(","),
    },
  )
  if (category === "doctor") {
    if (!payload.specialtyIds)
      errors.specialtyIds = [FIELD_GUIDE.specialtyIds.error]
  } else if (
    !payload.address &&
    !payload.phonePrimary &&
    !payload.phoneSecondary
  ) {
    const message = ["ঠিকানা বা ফোন নম্বর, অন্তত একটি দিন।"]
    errors.address ??= message
    errors.phonePrimary ??= message
  }
  return errors
}
