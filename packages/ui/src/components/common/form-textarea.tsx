import { cn } from "cn"

import { buildFieldDescribedBy, resolveFieldError } from "../../lib/form-data"
import type { FormTextareaProps } from "../../types/form.type"
import { Field, FieldDescription, FieldError, FieldLabel } from "../ui/field"
import { Textarea } from "../ui/textarea"

export function FormTextarea({
  id,
  name,
  label,
  error,
  hint,
  required,
  disabled,
  readOnly,
  className,
  "aria-describedby": callerDescribedBy,
  ...props
}: FormTextareaProps) {
  const resolvedError = resolveFieldError(error)
  const inputId = id ?? name
  const { errorId, hintId, describedBy } = buildFieldDescribedBy({
    inputId,
    resolvedError,
    hint,
    callerDescribedBy,
  })

  return (
    <Field data-invalid={resolvedError ? "true" : undefined}>
      {label ? (
        <FieldLabel htmlFor={inputId}>
          <span>{label}</span>
          {required ? (
            <span className="text-destructive" aria-hidden="true">
              *
            </span>
          ) : null}
        </FieldLabel>
      ) : null}

      <Textarea
        id={inputId}
        name={name}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={resolvedError ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          resolvedError &&
            "border-destructive focus-visible:border-destructive",
          className,
        )}
        {...props}
      />

      {hint && !resolvedError ? (
        <FieldDescription id={hintId}>{hint}</FieldDescription>
      ) : null}
      {resolvedError ? (
        <FieldError id={errorId} aria-live="polite">
          {resolvedError}
        </FieldError>
      ) : null}
    </Field>
  )
}
