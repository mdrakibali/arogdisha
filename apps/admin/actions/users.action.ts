"use server"

import { refresh } from "next/cache"
import { z } from "zod"
import {
  AdminUserRoleUpdateSchema,
  AdminUserStatusUpdateSchema,
} from "@arogdisha/contracts"
import { adminClients } from "@/lib/api-client"
import { adminActionError, type AdminActionState } from "@/lib/admin-action"
import { formText } from "@/lib/form-values"

export async function changeUserStatus(
  id: string,
  input: z.input<typeof AdminUserStatusUpdateSchema>,
): Promise<AdminActionState> {
  try {
    const { admin } = await adminClients()
    await admin.updateUserStatus(
      z.string().min(1).max(128).parse(id),
      AdminUserStatusUpdateSchema.parse(input),
    )
    refresh()
    return { status: "success", message: "অ্যাকাউন্টের অবস্থা পরিবর্তন করা হয়েছে।" }
  } catch (error) {
    return adminActionError(error)
  }
}

export async function changeUserRole(
  id: string,
  _state: AdminActionState,
  form: FormData,
): Promise<AdminActionState> {
  try {
    const { admin } = await adminClients()
    await admin.updateUserRole(
      z.string().min(1).max(128).parse(id),
      AdminUserRoleUpdateSchema.parse({
        role: formText(form, "role"),
        reason: formText(form, "reason"),
      }),
    )
    refresh()
    return { status: "success", message: "অ্যাকাউন্টের ভূমিকা পরিবর্তন করা হয়েছে।" }
  } catch (error) {
    return adminActionError(error)
  }
}
