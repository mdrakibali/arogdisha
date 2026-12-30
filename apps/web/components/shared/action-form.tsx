"use client"

import {
  startTransition,
  useEffect,
  useRef,
  type FormEvent,
  type ReactNode,
} from "react"
import type { FormActionState } from "@arogdisha/ui/types/form.type"

/**
 * React clears a form after its action ends, even when the action failed. This
 * form sends the data itself, so everything the person typed or ticked stays.
 */
export function ActionForm({
  action,
  state,
  className,
  children,
}: {
  action: (formData: FormData) => void
  state: FormActionState<Record<string, string>>
  className?: string
  children: ReactNode
}) {
  const form = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state.errors)
      form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [state])

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    startTransition(() => action(formData))
  }

  return (
    <form
      ref={form}
      noValidate
      action={action}
      onSubmit={onSubmit}
      className={className}
    >
      {children}
    </form>
  )
}
