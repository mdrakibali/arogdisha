import type { SubmitButtonProps } from "../../types/form.type"
import { Button } from "../ui/button"

export function SubmitButton({
  pending = false,
  label,
  pendingLabel,
  type = "submit",
  variant = "action",
  disabled,
  ...props
}: SubmitButtonProps) {
  return (
    <Button
      type={type}
      variant={variant}
      loading={pending}
      disabled={pending || disabled}
      {...props}
    >
      <span>{pending ? pendingLabel : label}</span>
    </Button>
  )
}
