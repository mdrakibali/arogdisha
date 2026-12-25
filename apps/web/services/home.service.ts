import { ApiClientError } from "@arogdisha/api-client"

import { publicDirectoryClient } from "@/lib/api-client"

export const getHome = async () => {
  const api = publicDirectoryClient()
  const [summary, hospital, doctors, clinics, bloodBanks, tests] =
    await Promise.all([
      api.getHomeSummary(),
      api.getHospital().catch((error: unknown) => {
        if (error instanceof ApiClientError && error.statusCode === 404)
          return null
        throw error
      }),
      api.getDoctors({ limit: 3 }),
      api.getClinics({ limit: 3 }),
      api.getBloodBanks({ limit: 3 }),
      api.getTests({ limit: 3 }),
    ])
  const prices = await Promise.all(
    tests.data.map(
      async (test) => (await api.getTestPrices(test.id, { limit: 3 })).data,
    ),
  )
  return {
    summary: summary.data,
    hospital: hospital?.data,
    doctors: doctors.data,
    clinics: clinics.data,
    bloodBanks: bloodBanks.data,
    prices: prices.flat().filter((row) => row.priceBdt !== null),
  }
}
