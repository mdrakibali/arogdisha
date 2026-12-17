import type { FormFieldError } from "../types/form.type"

export function extractFormStrings(formData: FormData): Record<string, string> {
  return Object.fromEntries(
    Array.from(formData.entries()).flatMap(([key, value]) =>
      typeof value === "string" && !key.startsWith("$ACTION")
        ? [[key, value]]
        : [],
    ),
  )
}

export function resolveFieldError(error?: FormFieldError): string | undefined {
  if (Array.isArray(error)) {
    return error[0]
  }
  return error
}

export function buildFieldDescribedBy({
  inputId,
  resolvedError,
  hint,
  callerDescribedBy,
}: {
  inputId?: string
  resolvedError?: string
  hint?: string
  callerDescribedBy?: string
}) {
  const errorId = inputId ? `${inputId}-error` : undefined
  const hintId = inputId ? `${inputId}-hint` : undefined
  const describedBy =
    [
      callerDescribedBy,
      resolvedError ? errorId : null,
      hint && !resolvedError ? hintId : null,
    ]
      .filter(Boolean)
      .join(" ") || undefined

  return { errorId, hintId, describedBy }
}
