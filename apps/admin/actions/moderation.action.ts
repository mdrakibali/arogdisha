"use server"

import { refresh } from "next/cache"
import { z } from "zod"
import {
  ContributionApprovalInputSchema,
  ContributionDecisionInputSchema,
  ReviewApprovalInputSchema,
  ReviewDecisionInputSchema,
} from "@arogdisha/contracts/validators/community"
import { AdminSourceInputSchema } from "@arogdisha/contracts"
import { adminClients } from "@/lib/api-client"
import {
  adminActionError,
  formText,
  type AdminActionState,
} from "@/lib/admin-action"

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
    const input = ReviewDecisionInputSchema.parse({
      reason:
        decision === "changes"
          ? `সংশোধন করে আবার জমা দিন। ${formText(form, "moderationReason")}`
          : formText(form, "moderationReason"),
      expectedUpdatedAt: updatedAt,
    })
    const { admin } = await adminClients()
    if (decision === "approve") {
      await admin.approveReview(
        reviewId,
        ReviewApprovalInputSchema.parse({
          ...input,
          redactedComment: formText(form, "redactedText") || undefined,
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
    const input = ContributionDecisionInputSchema.parse({
      reason: formText(form, "moderationReason"),
      expectedVersion: version,
    })
    const { admin } = await adminClients()
    if (decision === "approve") {
      const selected = formText(form, "sourceId")
      const note = formText(form, "sourceNote")
      const sourceId =
        selected && selected !== "new"
          ? selected
          : note
            ? (
                await admin.createSource(
                  AdminSourceInputSchema.parse({
                    sourceType: "FIELD_VERIFICATION",
                    name: note.slice(0, 160),
                    notes: note.slice(0, 500),
                  }),
                )
              ).data.id
            : undefined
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
