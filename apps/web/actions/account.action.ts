"use server"

import { refreshAccountRoute } from "@/lib/cache-revalidate"
import { z } from "zod"
import { UpdateMeSchema } from "@arogdisha/contracts"

import { apiActionError } from "@/lib/action-errors"
import { authenticatedClients } from "@/lib/api-client"
import {
  createFormActionSuccess,
  createValidationErrorState,
} from "@arogdisha/ui/lib/form-data"
import type { FormActionState } from "@arogdisha/ui/types/form.type"

export async function updateProfileAction(
  _prevState: FormActionState<Record<string, string>>,
  formData: FormData,
): Promise<FormActionState<Record<string, string>>> {
  const displayName = formData.get("displayName")
  const inputs = {
    displayName:
      typeof displayName === "string" ? displayName.slice(0, 200) : "",
  }
  try {
    const { account } = await authenticatedClients()
    await account.getProfile()
    const parsed = UpdateMeSchema.safeParse({ name: displayName })
    if (!parsed.success) {
      return createValidationErrorState<Record<string, string>>({
        fieldErrors: {
          displayName: parsed.error.issues.map(({ message }) => message),
        },
        inputs,
      })
    }
    const { data } = await account.updateProfile(parsed.data)
    refreshAccountRoute("/account")
    return createFormActionSuccess({
      message: "প্রোফাইলের নাম আপডেট হয়েছে।",
      inputs: { displayName: data.name },
    })
  } catch (error) {
    return apiActionError(error, inputs)
  }
}

export async function revokeOtherSessionsAction(): Promise<
  FormActionState<Record<string, string>>
> {
  try {
    const { auth, account } = await authenticatedClients()
    await account.getProfile()
    await auth.request(
      "/api/auth/revoke-other-sessions",
      z.object({ status: z.literal(true) }),
      {
        method: "POST",
        body: {},
      },
    )
    refreshAccountRoute("/account/settings")
    return createFormActionSuccess({ message: "অন্য সেশনগুলো বন্ধ হয়েছে।" })
  } catch (error) {
    return apiActionError(error)
  }
}
