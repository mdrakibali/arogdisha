"use server"

import { refreshAccountRoute } from "@/lib/cache-revalidate"
import {
  ContributionSubmissionSchema,
  ContributionUpdateSchema,
} from "@arogdisha/contracts"
import { z } from "zod"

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
    if (
      raw.consent !== "on" ||
      !raw.sourceText?.trim() ||
      raw.sourceText.trim().length > 300
    ) {
      return createValidationErrorState<Record<string, string>>({
        fieldErrors: {
          sourceText: ["প্রকাশিত উৎস উল্লেখ করুন (সর্বোচ্চ ৩০০ অক্ষর)।"],
          ...(raw.consent !== "on" ? { consent: ["সম্মতি দিন।"] } : {}),
        },
        inputs,
      })
    }
    const parsed = contributionInput(category, raw)
    if (!parsed.success) {
      const fieldErrors = Object.fromEntries(
        parsed.error.issues.map((issue) => [
          String(issue.path[1] ?? issue.path[0] ?? "proposedPayload"),
          [issue.message],
        ]),
      )
      return createValidationErrorState<Record<string, string>>({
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
      message: "পর্যালোচনার জন্য তথ্য জমা হয়েছে।",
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
  try {
    const { account, community } = await authenticatedClients()
    await account.getProfile()
    const id = z.uuid().parse(formData.get("id"))
    const expectedVersion = z.coerce
      .number()
      .int()
      .positive()
      .parse(formData.get("version"))
    const { data } = await community.getMyContributionById(id)
    const fields =
      data.targetEntityType &&
      Object.hasOwn(correctionFields, data.targetEntityType)
        ? correctionFields[
            data.targetEntityType as keyof typeof correctionFields
          ]
        : data.category !== "correction"
          ? newContributionFields[data.category]
          : []
    const proposedPayload = { ...data.proposedPayload }
    for (const field of fields) {
      const change = formData.get(`payload.${field}`)
      if (typeof change !== "string") continue
      if (field === "specialtyIds") {
        if (change) proposedPayload[field] = [change]
      } else if (change.trim()) {
        proposedPayload[field] = change.trim()
      } else {
        delete proposedPayload[field]
      }
    }
    if (
      data.targetEntityType === "doctor_chamber" &&
      formData.get("includeSlots") === "yes"
    ) {
      proposedPayload.slots = submittedSchedule(formData)
    }
    if (!data.targetEntityType)
      applyContributionRows(proposedPayload, extractFormStrings(formData))
    const checked = ContributionSubmissionSchema.safeParse({
      category: data.category,
      targetEntityType: data.targetEntityType ?? undefined,
      targetEntityId: data.targetEntityId ?? undefined,
      proposedPayload: latinDigitFields(proposedPayload),
    })
    if (!checked.success) {
      return createValidationErrorState<Record<string, string>>({
        message: checked.error.issues[0]?.message,
        fieldErrors: {},
      })
    }
    const update = ContributionUpdateSchema.parse({
      expectedVersion,
      baseVersion:
        formData.get("confirmRebase") === "on"
          ? z.coerce
              .number()
              .int()
              .positive()
              .parse(formData.get("targetVersion"))
          : undefined,
      proposedPayload: checked.data.proposedPayload,
      sourceNote: String(formData.get("sourceNote") ?? "").trim() || null,
    })
    await community.updateMyContribution(id, update, turnstileToken(formData))
    refreshAccountRoute("/account/contributions", id)
    return createFormActionSuccess({
      message: "পরিবর্তন পর্যালোচনার জন্য জমা হয়েছে।",
    })
  } catch (error) {
    return apiActionError(error)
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
