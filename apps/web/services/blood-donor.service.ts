import type { BloodDonorQuery } from "@arogdisha/contracts"

import { publicSocialClient } from "@/lib/api-client"

export const getBloodDonors = (query: Partial<BloodDonorQuery>) =>
  publicSocialClient().listDonors(query)
