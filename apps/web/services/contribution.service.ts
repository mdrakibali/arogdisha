import type {
  ContributeCategory,
  ContributionStatus,
} from "@arogdisha/contracts"

import { authenticatedClients, getPublicData } from "@/lib/api-client"

export async function getMyContributions(
  page: number,
  status?: ContributionStatus,
  category?: ContributeCategory,
) {
  const { community } = await authenticatedClients()
  return community.getMyContributions({ page, status, category })
}

export const getMyContribution = async (id: string) => {
  const { community } = await authenticatedClients()
  return getPublicData(community.getMyContributionById(id))
}
