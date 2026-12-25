import type { z } from "zod"

import type {
  ChamberProposalSchema,
  ContributionStatusSchema,
  ContributionSummarySchema,
  ProposalVoteInputSchema,
} from "../validators/contribution.validator"

export type ContributionStatus = z.infer<typeof ContributionStatusSchema>
export type ContributionSummary = z.infer<typeof ContributionSummarySchema>
export type ChamberProposal = z.infer<typeof ChamberProposalSchema>
export type ProposalVoteInput = z.infer<typeof ProposalVoteInputSchema>
