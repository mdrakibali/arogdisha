"use server"

import { refreshAccountRoute } from "@/lib/cache-revalidate"
import {
  ContributionSubmissionSchema,
  CorrectionPayloadSchemas,
  type ContributionSubmission,
} from "@arogdisha/contracts"

import {
  changedFields,
  FIX_FIELDS_MESSAGE,
  NOTHING_CHANGED_MESSAGE,
  payloadErrors,
  pickFields,
  sameSchedule,
  sourceErrors,
  type ScheduleSlot,
} from "@/actions/contribution-form"
import { correctionFields } from "@/constants/contribution-fields.constant"
import { apiActionError, turnstileToken } from "@/lib/action-errors"
import { authenticatedClients } from "@/lib/api-client"
import { latinDigitFields, submittedSchedule } from "@/lib/contribution-input"
import {
  createFormActionSuccess,
  createValidationErrorState,
  extractFormStrings,
} from "@arogdisha/ui/lib/form-data"
import type { FormActionState } from "@arogdisha/ui/types/form.type"

type State = FormActionState<Record<string, string>>
type TargetType = NonNullable<ContributionSubmission["targetEntityType"]>
type Values = Readonly<Partial<Record<string, string>>>

async function submitCorrection(
  targetType: TargetType,
  targetId: string,
  changes: Record<string, unknown>,
  inputs: Record<string, string>,
  formData: FormData,
): Promise<State> {
  try {
    const { account, community } = await authenticatedClients()
    await account.getProfile()
    const noteErrors = sourceErrors("sourceNote", inputs.sourceNote)
    if (!Object.keys(changes).length)
      return createValidationErrorState<Record<string, string>>({
        message: NOTHING_CHANGED_MESSAGE,
        fieldErrors: noteErrors,
        inputs,
      })

    const proposedPayload = latinDigitFields(changes)
    const parsed = ContributionSubmissionSchema.safeParse({
      category: "correction",
      targetEntityType: targetType,
      targetEntityId: targetId,
      sourceNote: inputs.sourceNote,
      proposedPayload,
    })
    const fieldErrors = {
      ...payloadErrors(
        CorrectionPayloadSchemas[targetType],
        proposedPayload,
        parsed,
        { slots: formData.getAll("slot.key").map(String) },
      ),
      ...noteErrors,
    }
    if (!parsed.success || Object.keys(fieldErrors).length)
      return createValidationErrorState<Record<string, string>>({
        message: FIX_FIELDS_MESSAGE,
        fieldErrors,
        inputs,
      })

    const { data } = await community.submitContribution(
      parsed.data,
      turnstileToken(formData),
    )
    refreshAccountRoute("/account/contributions")
    return createFormActionSuccess({
      message: "ধন্যবাদ। আপনার সংশোধন জমা হয়েছে, মিলিয়ে দেখে প্রকাশ করা হবে।",
      inputs: { id: data.id },
    })
  } catch (error) {
    return apiActionError(error, inputs)
  }
}

export async function submitFullCorrectionAction(
  targetType: TargetType,
  targetId: string,
  published: Values,
  _previous: State,
  formData: FormData,
) {
  const raw = extractFormStrings(formData)
  const fields: readonly string[] = correctionFields[targetType] ?? []
  const inputs: Record<string, string> = { sourceNote: raw.sourceNote ?? "" }
  for (const field of fields)
    inputs[`edit.${field}`] = raw[`edit.${field}`]?.slice(0, 1000) ?? ""
  return submitCorrection(
    targetType,
    targetId,
    changedFields(fields, pickFields(raw, fields, "edit."), published),
    inputs,
    formData,
  )
}

export async function submitCorrectionAction(
  targetType: TargetType,
  targetId: string,
  published: Values,
  publishedSlots: readonly ScheduleSlot[],
  _previous: State,
  formData: FormData,
): Promise<State> {
  const {
    field = "",
    value,
    address,
    sourceNote,
  } = extractFormStrings(formData)
  const inputs = {
    field: field.slice(0, 60),
    value: value?.slice(0, 1000) ?? "",
    address: address?.slice(0, 1000) ?? "",
    sourceNote: sourceNote ?? "",
  }
  if (targetType === "doctor_chamber" && field === "slots") {
    const slots = submittedSchedule(formData)
    const changes = sameSchedule(slots, publishedSlots) ? {} : { slots }
    return submitCorrection(targetType, targetId, changes, inputs, formData)
  }
  const fields: readonly string[] = correctionFields[targetType] ?? []
  if (!fields.includes(field))
    return createValidationErrorState<Record<string, string>>({
      message: FIX_FIELDS_MESSAGE,
      fieldErrors: { field: ["কোন তথ্য ঠিক করবেন, তা বাছুন।"] },
      inputs,
    })
  const submitted =
    field === "googleMapsUrl"
      ? { googleMapsUrl: value, address }
      : { [field]: value }
  return submitCorrection(
    targetType,
    targetId,
    changedFields(Object.keys(submitted), submitted, published),
    inputs,
    formData,
  )
}
