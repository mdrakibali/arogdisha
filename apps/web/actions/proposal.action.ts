"use server"

import { revalidatePath } from "next/cache"
import { ProposalVoteInputSchema } from "@arogdisha/contracts"
import { z } from "zod"

import { apiActionError } from "@/lib/action-errors"
import { authenticatedClients } from "@/lib/api-client"
import {
  createFormActionSuccess,
  createValidationErrorState,
} from "@arogdisha/ui/lib/form-data"
import type { FormActionState } from "@arogdisha/ui/types/form.type"

type VoteState = FormActionState<Record<string, string>>

export async function voteOnProposalAction(
  proposalId: string,
  version: number,
  doctorSlug: string,
  _previous: VoteState,
  formData: FormData,
): Promise<VoteState> {
  try {
    const id = z.uuid().safeParse(proposalId)
    const vote = ProposalVoteInputSchema.safeParse({
      agrees: formData.get("answer") === "yes",
      expectedVersion: version,
    })
    if (!id.success || !vote.success)
      return createValidationErrorState<Record<string, string>>({
        fieldErrors: {},
      })
    const { community } = await authenticatedClients()
    const result = await community.voteOnProposal(id.data, vote.data)
    revalidatePath(`/doctors/${encodeURIComponent(doctorSlug)}`)
    return createFormActionSuccess({ message: result.message })
  } catch (error) {
    return apiActionError(error)
  }
}
