import type { LucideIcon } from "lucide-react"
import type { ComponentProps, ReactNode } from "react"
import type { ButtonProps } from "../components/ui/button"

export type FormFieldError = string | string[]

export type FormInputProps = Omit<ComponentProps<"input">, "size"> & {
  label?: string
  error?: FormFieldError
  hint?: string
  icon?: LucideIcon
  rightSlot?: ReactNode
}

export type FormTextareaProps = ComponentProps<"textarea"> & {
  label?: string
  error?: FormFieldError
  hint?: string
}

export type FormSelectOption = {
  value: string
  label: string
}

export type FormSelectProps = {
  id: string
  name: string
  label: string
  placeholder?: string
  options: readonly FormSelectOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  error?: FormFieldError
  hint?: string
  required?: boolean
  disabled?: boolean
}

export type FormCheckboxProps = {
  id: string
  name: string
  label: string
  description?: string
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  error?: FormFieldError
  required?: boolean
  disabled?: boolean
  className?: string
}

export type FormAlertProps = {
  variant?: "error" | "success"
  message?: string | null
  actionLabel?: string
  actionHref?: string
}

export type SubmitButtonProps = Omit<ButtonProps, "children"> & {
  pending?: boolean
  label: string
  pendingLabel: string
}
