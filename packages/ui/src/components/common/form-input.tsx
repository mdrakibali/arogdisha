import { cn } from "cn"

import { buildFieldDescribedBy, resolveFieldError } from "../../lib/form-data"
import type { FormInputProps } from "../../types/form.type"
import { Field, FieldDescription, FieldError, FieldLabel } from "../ui/field"
import { Input } from "../ui/input"

export function FormInput({
  id,
  name,
  type = "text",
  label,
  error,
  hint,
  icon: Icon,
  rightSlot,
  required,
  disabled,
  readOnly,
  className,
  "aria-describedby": callerDescribedBy,
  ...props
}: FormInputProps) {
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
      {label || rightSlot ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {label ? (
            <FieldLabel htmlFor={inputId}>
              <span>{label}</span>
              {required ? (
                <span className="text-destructive" aria-hidden="true">
                  *
                </span>
              ) : null}
            </FieldLabel>
          ) : (
            <span />
          )}
          {rightSlot}
        </div>
      ) : null}

      <div className="relative">
        {Icon ? (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
        ) : null}

        <Input
          id={inputId}
          name={name}
          type={type}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={resolvedError ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "min-h-11",
            Icon && "pl-10",
            resolvedError &&
              "border-destructive focus-visible:border-destructive",
            className,
          )}
          {...props}
        />
      </div>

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
