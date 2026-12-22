import "server-only"

import { z } from "zod"
import type { AdminFacilityListItem } from "@arogdisha/contracts"
import {
  adminQuery,
  verificationFilter,
  type AdminSearchParams,
} from "@/lib/admin-query"
import { getAdminData } from "@/services/session.service"

export async function listAdminFacilities(
  searchParams: AdminSearchParams,
  facilityType: AdminFacilityListItem["facilityType"],
  next: string,
) {
  const { get, q, page, limit, upazila } = await adminQuery(searchParams)
  return getAdminData(
    (admin) =>
      admin.listFacilities({
        facilityType,
        q,
        page,
        limit,
        upazila,
        verificationStatus: verificationFilter(get("status")),
      }),
    next,
  )
}

export async function listAdminDoctors(searchParams: AdminSearchParams) {
  const { get, q, page, limit, upazila } = await adminQuery(searchParams)
  return getAdminData(
    (admin) =>
      admin.listDoctors({
        q,
        page,
        limit,
        upazila,
        verificationStatus: verificationFilter(get("status")),
      }),
    "/doctors",
  )
}

export async function listAdminTransport(searchParams: AdminSearchParams) {
  const { get, q, page, limit, upazila } = await adminQuery(searchParams)
  const options = {
    q,
    page,
    limit,
    upazila,
    verificationStatus: verificationFilter(get("status")),
  }
  return getAdminData(
    async (admin) =>
      get("kind") === "ambulance"
        ? await admin.listAmbulances(options)
        : await admin.listFacilities({ ...options, facilityType: "pharmacy" }),
    "/pharmacies-ambulances",
  )
}

export async function listAdminPrices(searchParams: AdminSearchParams) {
  const { get, q, page, limit, upazila } = await adminQuery(searchParams)
  const facility = z.uuid().safeParse(get("facilityId"))
  return getAdminData(
    (admin) =>
      admin.listTestPrices({
        q,
        page,
        limit,
        upazila,
        facilityId: facility.success ? facility.data : undefined,
        verificationStatus: verificationFilter(get("status")),
      }),
    "/test-prices",
  )
}
