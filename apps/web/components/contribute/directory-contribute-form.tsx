"use client"

import { useActionState } from "react"
import type { SpecialtyItem, UpazilaItem } from "@arogdisha/contracts"
import { ContributeSuccessCard } from "./contribute-success-card"

import { submitContributionAction } from "@/actions/contribute.action"
import { ContributeSourceConsent } from "@/components/contribute/contribute-source-consent"
import { DoctorContributeFields } from "./doctor-contribute-form"
import { FacilityBaseFields } from "./facility-base-fields"
import {
  newContributionFields,
  type NewContributionCategory,
} from "@/constants/contribution-fields.constant"
import { createInitialFormState } from "@arogdisha/ui/lib/form-data"

export function DirectoryContributeForm({
  category,
  upazilas = [],
  specialties = [],
}: {
  category: NewContributionCategory
  upazilas?: UpazilaItem[]
  specialties?: SpecialtyItem[]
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
      {category === "doctor" ? (
        <DoctorContributeFields specialties={specialties} state={state} />
      ) : (
        <FacilityBaseFields
          fields={newContributionFields[category]}
          upazilas={upazilas}
          state={state}
        />
      )}
      {state.errors?.proposedPayload?.length ? (
        <p role="alert" className="text-sm text-destructive">
          {state.errors.proposedPayload[0]}
        </p>
      ) : null}
      <p className="text-sm text-muted-foreground">
        প্রকাশিত উৎসের লিংক বা বিবরণ দিতে পারবেন। ফাইল সংযুক্তি বর্তমানে উপলব্ধ নয়।
      </p>
      <ContributeSourceConsent state={state} pending={pending} />
    </form>
  )
}
