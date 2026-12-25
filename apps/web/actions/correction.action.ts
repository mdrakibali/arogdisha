"use server"

import { refreshAccountRoute } from "@/lib/cache-revalidate"
import {
  ContributionSubmissionSchema,
  type ContributionSubmission,
} from "@arogdisha/contracts"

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

async function submitCorrection(
  targetType: NonNullable<ContributionSubmission["targetEntityType"]>,
  targetId: string,
  _previous: FormActionState<Record<string, string>>,
  formData: FormData,
  publishedValues?: Readonly<Partial<Record<string, string>>>,
): Promise<FormActionState<Record<string, string>>> {
  const raw = extractFormStrings(formData)
  const fullEdit = publishedValues !== undefined
  const inputs: Record<string, string> = {
    field: raw.field?.slice(0, 60) ?? "",
    value: raw.value?.slice(0, 1000) ?? "",
    sourceNote: raw.sourceNote?.slice(0, 300) ?? "",
  }
  try {
    const { account, community } = await authenticatedClients()
    await account.getProfile()
    const field = inputs.field
    const schedule = targetType === "doctor_chamber" && field === "slots"
    const fields: readonly string[] = correctionFields[targetType] ?? []
    if (fullEdit) {
      for (const field of fields)
        inputs[`edit.${field}`] = raw[`edit.${field}`]?.slice(0, 1000) ?? ""
    }
    if (
      (!fullEdit && !schedule && !fields.includes(field)) ||
      !raw.sourceNote?.trim()
    ) {
      return createValidationErrorState<Record<string, string>>({
        message: "সংশোধনের ফিল্ড ও প্রকাশিত উৎস উল্লেখ করুন।",
        fieldErrors: {},
        inputs,
      })
    }
    const proposedPayload: Record<string, unknown> = fullEdit
      ? Object.fromEntries(
          fields.flatMap((key) => {
            const value = raw[`edit.${key}`]?.trim()
            return value && value !== publishedValues[key]?.trim()
              ? [[key, value]]
              : []
          }),
        )
      : {
          [field]: schedule ? submittedSchedule(formData) : raw.value,
          ...(field === "googleMapsUrl" ? { address: raw.address } : {}),
        }
    if (fullEdit && proposedPayload.googleMapsUrl && !proposedPayload.address) {
      proposedPayload.address = raw["edit.address"]?.trim()
    }
    const parsed = ContributionSubmissionSchema.safeParse({
      category: "correction",
      targetEntityType: targetType,
      targetEntityId: targetId,
      sourceNote: raw.sourceNote,
      proposedPayload: latinDigitFields(proposedPayload),
    })
    if (!parsed.success) {
      return createValidationErrorState<Record<string, string>>({
        message: parsed.error.issues[0]?.message,
        fieldErrors: {},
        inputs,
      })
    }
    const { data } = await community.submitContribution(
      parsed.data,
      turnstileToken(formData),
    )
    refreshAccountRoute("/account/contributions")
    return createFormActionSuccess({
      message: "সংশোধনের প্রস্তাব পর্যালোচনার জন্য জমা হয়েছে।",
      inputs: { id: data.id },
    })
  } catch (error) {
    return apiActionError(error, inputs)
  }
}

export async function submitFullCorrectionAction(
  targetType: NonNullable<ContributionSubmission["targetEntityType"]>,
  targetId: string,
  values: Readonly<Partial<Record<string, string>>>,
  previous: FormActionState<Record<string, string>>,
  formData: FormData,
) {
  return submitCorrection(targetType, targetId, previous, formData, values)
}

export async function submitCorrectionAction(
  targetType: NonNullable<ContributionSubmission["targetEntityType"]>,
  targetId: string,
  previous: FormActionState<Record<string, string>>,
  formData: FormData,
) {
  return submitCorrection(targetType, targetId, previous, formData)
}
