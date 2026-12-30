"use server"

import { refresh } from "next/cache"
import { z } from "zod"
import {
  ContributionApprovalInputSchema,
  ContributionDecisionInputSchema,
  ReviewApprovalInputSchema,
  ReviewDecisionInputSchema,
} from "@arogdisha/contracts/validators/community"
import { adminClients } from "@/lib/api-client"
import { adminActionError, type AdminActionState } from "@/lib/admin-action"
import { createFieldSource } from "@/lib/field-source"
import { formText } from "@/lib/form-values"
import {
  parseContributionForm,
  parseReviewForm,
} from "@/validators/admin.validator"

export async function moderateReview(
  id: string,
  updatedAt: string,
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    const reviewId = z.uuid().parse(id)
    const decision = z
      .enum(["approve", "reject", "changes"])
      .parse(formText(form, "decision"))
    const { reason, redactedComment } = parseReviewForm(form, decision)
    const input = ReviewDecisionInputSchema.parse({
      reason,
      expectedUpdatedAt: updatedAt,
    })
    const { admin } = await adminClients()
    if (decision === "approve") {
      await admin.approveReview(
        reviewId,
        ReviewApprovalInputSchema.parse({
          ...input,
          redactedComment,
          removeVisitContext: form.get("removeVisitContext") === "on",
        }),
      )
    } else {
      await admin.rejectReview(reviewId, input)
    }
    refresh()
    return {
      status: "success",
      message:
        decision === "approve"
          ? "রিভিউটি প্রকাশিত হয়েছে।"
          : decision === "changes"
            ? "রিভিউয়ের সংশোধন বার্তা সংরক্ষণ করা হয়েছে।"
            : "রিভিউটি প্রত্যাখ্যাত হয়েছে।",
    }
  } catch (error) {
    return adminActionError(error)
  }
}

/** Takes back something that was published without an admin. */
export async function undoPublication(target: {
  kind: "contribution" | "review"
  id: string
  updatedAt: string
}): Promise<AdminActionState> {
  try {
    const id = z.uuid().parse(target.id)
    const { admin } = await adminClients()
    if (target.kind === "contribution") await admin.undoContribution(id)
    else
      await admin.rejectReview(
        id,
        ReviewDecisionInputSchema.parse({
          reason: "প্রকাশের পর অ্যাডমিন দেখে সরিয়েছেন।",
          expectedUpdatedAt: target.updatedAt,
        }),
      )
    refresh()
    return { status: "success", message: "সরানো হয়েছে।" }
  } catch (error) {
    return adminActionError(error)
  }
}

export async function moderateContribution(
  id: string,
  version: number,
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    const contributionId = z.uuid().parse(id)
    const decision = z
      .enum(["approve", "reject", "changes"])
      .parse(formText(form, "decision"))
    const { reason, notes } = parseContributionForm(form)
    const input = ContributionDecisionInputSchema.parse({
      reason,
      expectedVersion: version,
    })
    const { admin } = await adminClients()
    if (decision === "approve") {
      const selected = formText(form, "sourceId")
      const sourceId =
        selected && selected !== "new"
          ? selected
          : await createFieldSource(admin, notes, notes)
      await admin.approveContribution(
        contributionId,
        ContributionApprovalInputSchema.parse({
          ...input,
          sourceId,
          markVerified: form.get("markVerified") === "on",
        }),
      )
    } else if (decision === "reject")
      await admin.rejectContribution(contributionId, input)
    else await admin.requestContributionRevision(contributionId, input)
    refresh()
    return { status: "success", message: "অবদানের সিদ্ধান্ত সংরক্ষিত হয়েছে।" }
  } catch (error) {
    return adminActionError(error)
  }
}
