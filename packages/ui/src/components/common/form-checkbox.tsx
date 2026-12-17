"use client"

import { cn } from "cn"

import { buildFieldDescribedBy, resolveFieldError } from "../../lib/form-data"
import type { FormCheckboxProps } from "../../types/form.type"
import { Checkbox } from "../ui/checkbox"
import { Field, FieldDescription, FieldError, FieldLabel } from "../ui/field"

export function FormCheckbox({
  id,
  name,
  label,
  description,
  checked,
  defaultChecked,
  onCheckedChange,
  error,
  required = false,
  disabled = false,
  className,
}: FormCheckboxProps) {
  const resolvedError = resolveFieldError(error)
  const { errorId, hintId, describedBy } = buildFieldDescribedBy({
    inputId: id,
    resolvedError,
    hint: description,
  })

  return (
    <Field
      data-invalid={resolvedError ? "true" : undefined}
      className={cn("gap-1.5", className)}
    >
      <div className="flex min-h-11 items-start gap-3">
        <Checkbox
          id={id}
          name={name}
          checked={checked}
          defaultChecked={defaultChecked}
          onCheckedChange={(next) => onCheckedChange?.(Boolean(next))}
          required={required}
          disabled={disabled}
          aria-invalid={resolvedError ? true : undefined}
          aria-describedby={describedBy}
          className="mt-0.5"
        />
        <div className="grid gap-1 leading-snug">
          <FieldLabel htmlFor={id} className="cursor-pointer font-medium">
            <span>{label}</span>
            {required ? (
              <span className="text-destructive" aria-hidden="true">
                *
              </span>
            ) : null}
          </FieldLabel>
          {description && !resolvedError ? (
            <FieldDescription id={hintId}>{description}</FieldDescription>
          ) : null}
        </div>
      </div>

      {resolvedError ? (
        <FieldError id={errorId} aria-live="polite">
          {resolvedError}
        </FieldError>
      ) : null}
    </Field>
  )
}
