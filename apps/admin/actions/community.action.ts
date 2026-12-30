"use server"

import { refresh } from "next/cache"
import { z } from "zod"
import {
  AdminCommunityDecisionSchema,
  CommunityTargetSchema,
  type AdminCommunityDecision,
  type AdminCommunityItem,
} from "@arogdisha/contracts"
import { adminClients } from "@/lib/api-client"
import { adminActionError, type AdminActionState } from "@/lib/admin-action"

export async function decideCommunityItem(
  targetType: AdminCommunityItem["targetType"],
  id: string,
  status: AdminCommunityDecision["status"],
): Promise<AdminActionState> {
  try {
    const { admin } = await adminClients()
    await admin.decideCommunityItem(
      CommunityTargetSchema.parse(targetType),
      z.uuid().parse(id),
      AdminCommunityDecisionSchema.parse({ status }),
    )
    refresh()
    return {
      status: "success",
      message:
        status === "HIDDEN" ? "লেখাটি লুকানো হয়েছে।" : "লেখাটি আবার দেখা যাচ্ছে।",
    }
  } catch (error) {
    return adminActionError(error)
  }
}
