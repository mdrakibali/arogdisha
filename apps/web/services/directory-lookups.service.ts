import { upazilaCache } from "@/constants/cache-tags"
import { publicDirectoryClient } from "@/lib/api-client"

export const getUpazilas = async () =>
  (await publicDirectoryClient(upazilaCache).getUpazilas()).data
export const getSpecialties = async () =>
  (await publicDirectoryClient().getSpecialties()).data
