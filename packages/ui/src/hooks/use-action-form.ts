"use client"

import { useActionState, useTransition } from "react"

import { createInitialFormState } from "../lib/form-data"
import type { FormActionState } from "../types/form.type"

export function useActionForm<TInputs = Record<string, string>>(
  actionFn: (
    prevState: FormActionState<TInputs>,
    formData: FormData,
  ) => Promise<FormActionState<TInputs>>,
  initialState?: FormActionState<TInputs>,
) {
  const [state, action, actionPending] = useActionState(
    actionFn,
    initialState ?? createInitialFormState<TInputs>(),
  )
  const [transitionPending, startTransition] = useTransition()

  function submitWithTransition(formData: FormData) {
    startTransition(() => {
      action(formData)
    })
  }

  return {
    state,
    action,
    submitWithTransition,
    pending: actionPending || transitionPending,
  }
}
