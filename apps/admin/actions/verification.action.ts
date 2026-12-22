"use server"

import { refresh } from "next/cache"
import { AdminVerificationInputSchema } from "@arogdisha/contracts"
import { z } from "zod"
import { adminClients } from "@/lib/api-client"
import {
  adminActionError,
  formText,
  type AdminActionState,
} from "@/lib/admin-action"

export async function submitVerification(
  record: Pick<
    z.output<typeof AdminVerificationInputSchema>,
    "entityType" | "entityId" | "expectedVersion" | "sourceId"
  >,
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    const intent = z
      .enum(["approve", "pending"])
      .parse(formText(form, "intent"))
    const decision = formText(form, "decisionReason")
    const evidence = formText(form, "evidenceNotes")
    const { admin } = await adminClients()
    await admin.verifyRecord(
      AdminVerificationInputSchema.parse({
        ...record,
        sourceId: formText(form, "sourceId") || record.sourceId || undefined,
        reason: evidence ? `${decision}\n${evidence}` : decision,
        verificationStatus: intent === "approve" ? "VERIFIED" : "PENDING",
      }),
    )
    refresh()
    return { status: "success", message: "যাচাইয়ের সিদ্ধান্ত সংরক্ষণ করা হয়েছে।" }
  } catch (error) {
    return adminActionError(error)
  }
}
