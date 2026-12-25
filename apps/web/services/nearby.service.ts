import { publicDirectoryClient } from "@/lib/api-client"

/** Every published place, so sorting by distance can stay on the device. */
export async function getAllFacilities() {
  const api = publicDirectoryClient()
  const limit = 100
  const lists = await Promise.all([
    api.getHospitals({ limit }),
    api.getClinics({ limit }),
    api.getBloodBanks({ limit }),
    api.getPharmacies({ limit }),
  ])
  return lists.flatMap((list) => list.data)
}
