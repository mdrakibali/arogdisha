import "server-only"

import { adminQuery, type AdminSearchParams } from "@/lib/admin-query"
import { getAdminData } from "@/services/session.service"

export async function listCatalogSpecialties(searchParams: AdminSearchParams) {
  const { q, page, limit } = await adminQuery(searchParams)
  return getAdminData(
    (admin) => admin.searchSpecialties({ q, page, limit }),
    "/specialties",
  )
}

export async function listCatalogTests(searchParams: AdminSearchParams) {
  const { q, page, limit } = await adminQuery(searchParams)
  return getAdminData(
    (admin) => admin.searchMedicalTests({ q, page, limit }),
    "/medical-tests",
  )
}
