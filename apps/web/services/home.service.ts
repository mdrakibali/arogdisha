import { ApiClientError } from "@arogdisha/api-client"
import { WEEKDAY_LABEL_BN } from "@arogdisha/contracts"

import { publicDirectoryClient } from "@/lib/api-client"
import { getCommunityPosts } from "@/services/community.service"
import { todayInDhaka } from "@/lib/chamber-schedule"

export const getHome = async () => {
  const api = publicDirectoryClient()
  const today = todayInDhaka()
  const [summary, hospital, sittingToday, clinics, bloodBanks, tests, posts] =
    await Promise.all([
      api.getHomeSummary(),
      api.getHospital().catch((error: unknown) => {
        if (error instanceof ApiClientError && error.statusCode === 404)
          return null
        throw error
      }),
      api.getDoctors({ day: today, limit: 12 }),
      api.getClinics({ limit: 12 }),
      api.getBloodBanks({ limit: 3 }),
      api.getTests({ limit: 3 }),
      // The home page is useful without the newest posts.
      getCommunityPosts({ limit: 3 }).then(
        (result) => result.data,
        () => [],
      ),
    ])
  const openToday = sittingToday.data.length > 0
  const doctors = openToday ? sittingToday : await api.getDoctors({ limit: 12 })
  const prices = await Promise.all(
    tests.data.map(
      async (test) => (await api.getTestPrices(test.id, { limit: 3 })).data,
    ),
  )
  return {
    summary: summary.data,
    hospital: hospital?.data,
    doctors: doctors.data,
    todayLabel: openToday ? WEEKDAY_LABEL_BN[today] : null,
    clinics: clinics.data,
    bloodBanks: bloodBanks.data,
    posts,
    prices: prices.flat().filter((row) => row.priceBdt !== null),
  }
}
