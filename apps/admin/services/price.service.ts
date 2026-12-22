import "server-only"

import { notFound } from "next/navigation"
import { z } from "zod"

import { adminQuery, type AdminSearchParams } from "@/lib/admin-query"
import { getAdminData } from "@/services/session.service"

export async function getPriceEditor(
  searchParams: AdminSearchParams,
  id?: string,
) {
  if (id && !z.uuid().safeParse(id).success) notFound()
  const { get, upazila } = await adminQuery(searchParams)
  return getAdminData(
    async (admin) => {
      const [tests, facilities, price, history] = await Promise.all([
        admin.listMedicalTests(),
        admin.lookupPriceFacilities({
          q: get("facility").slice(0, 120),
          upazila,
          limit: 50,
        }),
        id ? admin.getTestPrice(id) : undefined,
        id ? admin.getTestPriceHistory(id) : undefined,
      ])
      return {
        tests: tests.data,
        facilities: facilities.data,
        price: price?.data,
        history: history?.data ?? [],
      }
    },
    id ? `/test-prices/${id}` : "/test-prices/new",
  )
}
