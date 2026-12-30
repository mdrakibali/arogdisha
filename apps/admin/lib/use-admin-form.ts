"use client"

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type SubmitEvent,
} from "react"

import type { AdminActionState } from "@/lib/admin-action"

/**
 * Runs an admin server action without the browser's own field checks. React
 * clears a form after its action, so the form is submitted by hand: text, ticks
 * and chosen photos then stay in place when the server returns field errors.
 */
export function useAdminForm(
  save: (state: AdminActionState, form: FormData) => Promise<AdminActionState>,
) {
  const [state, action, pending] = useActionState(save, {
    status: "idle",
  } satisfies AdminActionState)
  const [submitter, setSubmitter] = useState("")
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state.status === "idle") return
    const form = formRef.current
    const invalid = form?.querySelector<HTMLElement>('[aria-invalid="true"]')
    if (invalid) invalid.focus()
    else
      form
        ?.querySelector('[role="alert"], [role="status"]')
        ?.scrollIntoView({ block: "nearest" })
  }, [state])

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const button = event.nativeEvent.submitter
    const data = new FormData(form, button)
    formRef.current = form
    setSubmitter(button instanceof HTMLButtonElement ? button.value : "")
    startTransition(() => action(data))
  }

  return {
    state,
    pending,
    /** The value of the button that is being submitted, "" for a plain button. */
    pendingValue: pending ? submitter : undefined,
    formProps: { action, onSubmit, noValidate: true },
  }
}
