"use client"

import { useActionState, type ReactNode } from "react"
import type { FormActionState } from "@arogdisha/ui/types/form.type"
import { ContributeSuccessCard } from "./contribute-success-card"

import { submitContributionAction } from "@/actions/contribute.action"
import { ContributeSourceConsent } from "@/components/contribute/contribute-source-consent"
import type { NewContributionCategory } from "@/constants/contribution-fields.constant"
import { createInitialFormState } from "@arogdisha/ui/lib/form-data"

export function DirectoryContributeForm({
  category,
  fields,
}: {
  category: NewContributionCategory
  fields: (state: FormActionState<Record<string, string>>) => ReactNode
}) {
  const [state, action, pending] = useActionState(
    submitContributionAction.bind(null, category),
    createInitialFormState(),
  )
  if (state.success) {
    return <ContributeSuccessCard state={state} />
  }
  return (
    <form action={action} className="space-y-5">
      {fields(state)}
      {["chambers", "services", "proposedPayload"].map((field) => {
        const message = state.errors?.[field]?.[0]
        return message ? (
          <p key={field} role="alert" className="text-sm text-destructive">
            {message}
          </p>
        ) : null
      })}
      <p className="text-sm text-muted-foreground">
        প্রকাশিত উৎসের লিংক বা বিবরণ দিতে পারবেন। ফাইল সংযুক্তি বর্তমানে উপলব্ধ নয়।
      </p>
      <ContributeSourceConsent state={state} pending={pending} />
    </form>
  )
}
