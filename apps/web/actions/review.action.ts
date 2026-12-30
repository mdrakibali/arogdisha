"use server"

import { refreshAccountRoute } from "@/lib/cache-revalidate"
import {
  ReviewSubmissionSchema,
  ReviewUpdateSchema,
} from "@arogdisha/contracts"
import { z } from "zod"

import { apiActionError, turnstileToken } from "@/lib/action-errors"
import { authenticatedClients } from "@/lib/api-client"
import {
  createFormActionSuccess,
  createValidationErrorState,
  extractFormStrings,
} from "@arogdisha/ui/lib/form-data"
import type { FormActionState } from "@arogdisha/ui/types/form.type"

type ReviewActionState = FormActionState<Record<string, string>>

function reviewInputs(formData: FormData) {
  const raw = extractFormStrings(formData)
  return {
    rating: raw.rating,
    comment: raw.comment,
    visitContext: raw.visitContext,
  }
}

const FIELD_MESSAGES: Partial<Record<string, string>> = {
  rating: "১ থেকে ৫ স্টারের মধ্যে একটি বাছুন।",
  visitContext: "সেবার নাম ১৬০ অক্ষরের মধ্যে লিখুন।",
  comment: "অন্তত ১০ অক্ষর, সর্বোচ্চ ১০০০ অক্ষরে লিখুন।",
}

function reviewErrors(error: z.ZodError) {
  return Object.fromEntries(
    error.issues.map(({ path, message }) => {
      const field = String(path[0] ?? "form")
      return [field, [FIELD_MESSAGES[field] ?? message]]
    }),
  )
}

export async function submitReviewAction(
  _previous: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const inputs = reviewInputs(formData)
  try {
    const { account, community } = await authenticatedClients()
    await account.getProfile()
    const parsed = ReviewSubmissionSchema.safeParse({
      ...inputs,
      visitContext: inputs.visitContext || undefined,
      targetType: formData.get("targetType"),
      targetId: formData.get("targetId"),
    })
    if (!parsed.success) {
      return createValidationErrorState<Record<string, string>>({
        fieldErrors: reviewErrors(parsed.error),
        inputs,
      })
    }
    await community.submitReview(parsed.data, turnstileToken(formData))
    refreshAccountRoute("/account/reviews")
    return createFormActionSuccess({
      message: "আপনার রিভিউ জমা হয়েছে। অনুমোদনের পর বা ৩ দিনের মধ্যে প্রকাশ হবে।",
    })
  } catch (error) {
    return apiActionError(error, inputs)
  }
}

export async function updateReviewAction(
  _previous: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const inputs = reviewInputs(formData)
  try {
    const { account, community } = await authenticatedClients()
    await account.getProfile()
    const id = z.uuid().safeParse(formData.get("id"))
    const parsed = ReviewUpdateSchema.safeParse({
      ...inputs,
      visitContext: inputs.visitContext || null,
    })
    if (!id.success)
      return createValidationErrorState<Record<string, string>>({
        fieldErrors: { id: ["রিভিউটি সঠিক নয়।"] },
      })
    if (!parsed.success) {
      return createValidationErrorState<Record<string, string>>({
        fieldErrors: reviewErrors(parsed.error),
        inputs,
      })
    }
    await community.updateMyReview(id.data, parsed.data)
    refreshAccountRoute("/account/reviews")
    return createFormActionSuccess({
      message: "রিভিউয়ের পরিবর্তন যাচাইয়ের জন্য জমা হয়েছে।",
    })
  } catch (error) {
    return apiActionError(error, inputs)
  }
}

export async function deleteReviewAction(
  _previous: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  try {
    const { account, community } = await authenticatedClients()
    await account.getProfile()
    const id = z.uuid().safeParse(formData.get("id"))
    if (!id.success)
      return createValidationErrorState<Record<string, string>>({
        fieldErrors: { id: ["রিভিউটি সঠিক নয়।"] },
      })
    const { data } = await community.deleteMyReview(id.data)
    if (!data.deleted) throw new Error("Review was not deleted")
    refreshAccountRoute("/account/reviews")
    return createFormActionSuccess({ message: "রিভিউ সরানো হয়েছে।" })
  } catch (error) {
    return apiActionError(error)
  }
}
