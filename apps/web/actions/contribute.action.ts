"use server"

import { refreshAccountRoute } from "@/lib/cache-revalidate"
import {
  CorrectionPayloadSchemas,
  ContributionSubmissionSchema,
  ContributionUpdateSchema,
} from "@arogdisha/contracts"
import { z } from "zod"

import {
  editedProposal,
  FIX_FIELDS_MESSAGE,
  newRecordErrors,
  payloadErrors,
  pickFields,
  sourceErrors,
} from "@/actions/contribution-form"
import {
  correctionFields,
  newContributionFields,
  type NewContributionCategory,
} from "@/constants/contribution-fields.constant"
import { apiActionError, turnstileToken } from "@/lib/action-errors"
import { authenticatedClients } from "@/lib/api-client"
import {
  applyContributionRows,
  contributionInput,
  latinDigitFields,
  submittedSchedule,
} from "@/lib/contribution-input"
import {
  createFormActionSuccess,
  createValidationErrorState,
  extractFormStrings,
} from "@arogdisha/ui/lib/form-data"
import type { FormActionState } from "@arogdisha/ui/types/form.type"

type ContributionActionState = FormActionState<Record<string, string>>

const VersionSchema = z.coerce.number().int().positive()

export async function submitContributionAction(
  category: NewContributionCategory,
  _previous: ContributionActionState,
  formData: FormData,
): Promise<ContributionActionState> {
  const raw = extractFormStrings(formData)
  const inputs = Object.fromEntries(
    [
      ...(Object.hasOwn(newContributionFields, category)
        ? newContributionFields[category]
        : []),
      "sourceText",
      "consent",
    ].map((field) => [field, raw[field]?.slice(0, 1000) ?? ""]),
  )
  try {
    const { account, community } = await authenticatedClients()
    await account.getProfile()
    if (!Object.hasOwn(newContributionFields, category)) {
      return createValidationErrorState<Record<string, string>>({
        fieldErrors: { category: ["সঠিক বিভাগ নির্বাচন করুন।"] },
        inputs,
      })
    }
    const payload = editedProposal({}, newContributionFields[category], raw)
    applyContributionRows(payload, raw)
    const parsed = contributionInput(category, raw)
    const fieldErrors = {
      ...newRecordErrors(category, latinDigitFields(payload), raw, parsed),
      ...sourceErrors("sourceText", raw.sourceText),
      ...(raw.consent !== "on"
        ? { consent: ["তথ্যগুলো সঠিক হলে এখানে টিক দিন।"] }
        : {}),
    }
    if (!parsed.success || Object.keys(fieldErrors).length) {
      return createValidationErrorState<Record<string, string>>({
        message: FIX_FIELDS_MESSAGE,
        fieldErrors,
        inputs,
      })
    }
    const { data } = await community.submitContribution(
      parsed.data,
      turnstileToken(formData),
    )
    refreshAccountRoute("/account/contributions")
    return createFormActionSuccess({
      message: "ধন্যবাদ। তথ্যটি জমা হয়েছে, মিলিয়ে দেখে প্রকাশ করা হবে।",
      inputs: { id: data.id, name: inputs.name ?? inputs.fullName },
    })
  } catch (error) {
    return apiActionError(error, inputs)
  }
}

export async function updateContributionAction(
  _previous: ContributionActionState,
  formData: FormData,
): Promise<ContributionActionState> {
  const raw = extractFormStrings(formData)
  const inputs = Object.fromEntries(
    Object.entries(raw)
      .filter(([name]) => name.startsWith("payload.") || name === "sourceNote")
      .map(([name, value]) => [name, value.slice(0, 1000)]),
  )
  try {
    const { account, community } = await authenticatedClients()
    await account.getProfile()
    const id = z.uuid().parse(raw.id)
    const expectedVersion = VersionSchema.parse(raw.version)
    const { data } = await community.getMyContributionById(id)
    const newCategory =
      data.targetEntityType || data.category === "correction"
        ? undefined
        : data.category
    const target =
      data.targetEntityType &&
      Object.hasOwn(correctionFields, data.targetEntityType)
        ? (data.targetEntityType as keyof typeof correctionFields)
        : undefined
    const fields = target
      ? correctionFields[target]
      : newCategory
        ? newContributionFields[newCategory]
        : []
    const edited = editedProposal(
      data.proposedPayload,
      fields,
      pickFields(raw, fields, "payload."),
    )
    if (target === "doctor_chamber" && raw.includeSlots)
      edited.slots = submittedSchedule(formData)
    if (newCategory) applyContributionRows(edited, raw)
    const proposedPayload = latinDigitFields(edited)

    const checked = ContributionSubmissionSchema.safeParse({
      category: data.category,
      targetEntityType: data.targetEntityType ?? undefined,
      targetEntityId: data.targetEntityId ?? undefined,
      proposedPayload,
    })
    const rebase =
      raw.targetVersion === undefined
        ? undefined
        : VersionSchema.safeParse(raw.targetVersion)
    if (rebase && !rebase.success)
      return createValidationErrorState<Record<string, string>>({
        message:
          "মূল তথ্যটি এখন আর প্রকাশিত নেই, তাই এই প্রস্তাব জমা দেওয়া যাচ্ছে না।",
        fieldErrors: {},
        inputs,
      })
    const fieldErrors = {
      ...(target &&
        payloadErrors(
          CorrectionPayloadSchemas[target],
          proposedPayload,
          checked,
          { slots: formData.getAll("slot.key").map(String) },
        )),
      ...(newCategory &&
        newRecordErrors(newCategory, proposedPayload, raw, checked)),
      ...sourceErrors("sourceNote", raw.sourceNote),
      ...(rebase && raw.confirmRebase !== "on"
        ? { confirmRebase: ["এখনকার প্রকাশিত তথ্য দেখে এখানে টিক দিন।"] }
        : {}),
    }
    if (!checked.success || Object.keys(fieldErrors).length) {
      return createValidationErrorState<Record<string, string>>({
        message: Object.keys(edited).length
          ? FIX_FIELDS_MESSAGE
          : "অন্তত একটি তথ্য লিখুন। প্রস্তাবটি আর না চাইলে প্রত্যাহার করুন।",
        fieldErrors,
        inputs,
      })
    }
    const update = ContributionUpdateSchema.parse({
      expectedVersion,
      baseVersion: rebase?.data,
      proposedPayload: checked.data.proposedPayload,
      sourceNote: raw.sourceNote,
    })
    await community.updateMyContribution(id, update, turnstileToken(formData))
    refreshAccountRoute("/account/contributions", id)
    return createFormActionSuccess({
      message: "পরিবর্তন জমা হয়েছে, মিলিয়ে দেখে প্রকাশ করা হবে।",
    })
  } catch (error) {
    return apiActionError(error, inputs)
  }
}

export async function withdrawContributionAction(
  _previous: ContributionActionState,
  formData: FormData,
): Promise<ContributionActionState> {
  try {
    const { account, community } = await authenticatedClients()
    await account.getProfile()
    const id = z.uuid().parse(formData.get("id"))
    await community.withdrawMyContribution(id)
    refreshAccountRoute("/account/contributions", id)
    return createFormActionSuccess({ message: "অবদান প্রত্যাহার হয়েছে।" })
  } catch (error) {
    return apiActionError(error)
  }
}
