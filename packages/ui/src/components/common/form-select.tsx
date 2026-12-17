"use client"

import { buildFieldDescribedBy, resolveFieldError } from "../../lib/form-data"
import type { FormSelectProps } from "../../types/form.type"
import { Field, FieldDescription, FieldError, FieldLabel } from "../ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select"

export function FormSelect({
  id,
  name,
  label,
  placeholder,
  options,
  value,
  defaultValue,
  onValueChange,
  error,
  hint,
  required = false,
  disabled = false,
}: FormSelectProps) {
  const resolvedError = resolveFieldError(error)
  const { errorId, hintId, describedBy } = buildFieldDescribedBy({
    inputId: id,
    resolvedError,
    hint,
  })

  return (
    <Field data-invalid={resolvedError ? "true" : undefined}>
      <FieldLabel htmlFor={id}>
        <span>{label}</span>
        {required ? (
          <span className="text-destructive" aria-hidden="true">
            *
          </span>
        ) : null}
      </FieldLabel>

      <Select
        name={name}
        items={options}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => onValueChange?.(next ?? "")}
        required={required}
        disabled={disabled}
      >
        <SelectTrigger
          id={id}
          className="min-h-11 w-full cursor-pointer"
          aria-invalid={resolvedError ? true : undefined}
          aria-describedby={describedBy}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>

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
