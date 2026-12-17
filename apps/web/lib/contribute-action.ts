import type { z } from "zod"

import {
  createFormActionSuccess,
  createValidationErrorState,
  extractFormStrings,
} from "@arogdisha/ui/lib/form-data"
import type { FormActionState } from "@arogdisha/ui/types/form.type"

export function createContributeAction(
  schema: z.ZodTypeAny,
  defaultEntityLabel: string,
) {
  return async function contributeAction(
    _prevState: FormActionState<Record<string, string>>,
    formData: FormData,
  ): Promise<FormActionState<Record<string, string>>> {
    const rawInputs = extractFormStrings(formData)
    const parsed = schema.safeParse(rawInputs)

    if (!parsed.success) {
      return createValidationErrorState({
        fieldErrors: parsed.error.flatten().fieldErrors,
        inputs: rawInputs,
      })
    }

    const entityName =
      rawInputs.name?.trim() ||
      rawInputs.doctorName?.trim() ||
      defaultEntityLabel

    return createFormActionSuccess({
      message: `${entityName}-এর তথ্য পর্যালোচনার জন্য জমা হয়েছে।`,
      inputs: rawInputs,
    })
  }
}

