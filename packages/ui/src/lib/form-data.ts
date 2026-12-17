import type {
  FormActionState,
  FormFieldError,
  FormFieldErrors,
} from "../types/form.type"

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

export function createInitialFormState<
  TInputs = Record<string, string>,
>(): FormActionState<TInputs> {
  return { success: false }
}

export function createFormActionError<TInputs = Record<string, string>>({
  message,
  errors,
  inputs,
}: {
  message: string
  errors?: FormFieldErrors<TInputs>
  inputs?: Partial<TInputs>
}): FormActionState<TInputs> {
  return {
    success: false,
    message,
    errors,
    inputs,
    timestamp: Date.now(),
  }
}

export function createFormActionSuccess<TInputs = Record<string, string>>({
  message,
  inputs,
}: {
  message: string
  inputs?: Partial<TInputs>
}): FormActionState<TInputs> {
  return {
    success: true,
    message,
    inputs,
    timestamp: Date.now(),
  }
}

export function createValidationErrorState<TInputs = Record<string, string>>({
  fieldErrors,
  inputs,
  message = "দয়া করে প্রয়োজনীয় তথ্য সঠিকভাবে পূরণ করুন।",
}: {
  fieldErrors: FormFieldErrors<TInputs>
  inputs?: Partial<TInputs>
  message?: string
}): FormActionState<TInputs> {
  return createFormActionError({
    message,
    errors: fieldErrors,
    inputs,
  })
}
