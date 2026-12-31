import { WEEKDAY_LABEL_BN } from "@arogdisha/contracts"

import { publicDirectoryClient } from "@/lib/api-client"
import { todayInDhaka } from "@/lib/chamber-schedule"
import { getBloodDonors } from "@/services/blood-donor.service"
import { getCommunityPosts } from "@/services/community.service"
import { getEmergencyContacts } from "@/services/emergency.service"
import { getHospitalIfPublished } from "@/services/hospital.service"

const SHOWN_CONTACTS = 6

type Api = ReturnType<typeof publicDirectoryClient>

/** Who sits today. On a day when nobody does, the usual list. */
async function getHomeDoctors(api: Api) {
  const today = todayInDhaka()
  const sitting = await api.getDoctors({ day: today, limit: 12 })
  if (sitting.data.length)
    return { doctors: sitting.data, todayLabel: WEEKDAY_LABEL_BN[today] }
  const { data } = await api.getDoctors({ limit: 12 })
  return { doctors: data, todayLabel: null }
}

async function getHomePrices(api: Api) {
  const tests = await api.getTests({ limit: 3 })
  const prices = await Promise.all(
    tests.data.map(({ id }) => api.getTestPrices(id, { limit: 3 })),
  )
  return prices
    .flatMap(({ data }) => data)
    .filter((row) => row.priceBdt !== null)
}

export const getHome = async () => {
  const api = publicDirectoryClient()
  const [
    contacts,
    hospital,
    doctors,
    clinics,
    bloodBanks,
    donors,
    posts,
    prices,
  ] = await Promise.all([
    getEmergencyContacts(),
    getHospitalIfPublished(),
    getHomeDoctors(api),
    api.getClinics({ limit: 12 }),
    api.getBloodBanks({ limit: 3 }),
    getBloodDonors({ limit: 6 }).then(
      ({ data }) => data,
      () => [],
    ),
    getCommunityPosts({ limit: 4 }).then(
      ({ data }) => data,
      () => [],
    ),
    getHomePrices(api),
  ])
  return {
    ...doctors,
    contacts: contacts.slice(0, SHOWN_CONTACTS),
    hospital,
    clinics: clinics.data,
    bloodBanks: bloodBanks.data,
    donors,
    posts,
    prices,
  }
}
