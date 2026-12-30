import {
  createFormActionSuccess,
  createValidationErrorState,
} from "@arogdisha/ui/lib/form-data"
import type { FormActionState } from "@arogdisha/ui/types/form.type"
import type { z } from "zod"

import { apiActionError } from "@/lib/action-errors"

export type SocialFormState = FormActionState<Record<string, string>>

/** Text of a field, or null when it was left empty. */
export function fieldText(formData: FormData, name: string) {
  const value = formData.get(name)
  return typeof value === "string" && value.trim() ? value.trim() : null
}

/** Checks a form with its contract, sends it, and reports errors by field. */
export async function submitSocialForm<T>(
  schema: z.ZodType<T>,
  value: unknown,
  send: (input: T) => Promise<{ message: string }>,
): Promise<SocialFormState> {
  const parsed = schema.safeParse(value)
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {}
    for (const { path, message } of parsed.error.issues) {
      const field = String(path.at(-1) ?? "form")
      fieldErrors[field] = [...(fieldErrors[field] ?? []), message]
    }
    return createValidationErrorState<Record<string, string>>({ fieldErrors })
  }
  try {
    return createFormActionSuccess({
      message: (await send(parsed.data)).message,
    })
  } catch (error) {
    return apiActionError(error)
  }
}
