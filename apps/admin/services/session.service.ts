import "server-only"

import { ApiClientError } from "@arogdisha/api-client"
import { notFound, redirect } from "next/navigation"

import { adminClients } from "@/lib/api-client"

export async function adminRead<T>(
  read: () => Promise<T>,
  next = "/",
): Promise<T> {
  try {
    return await read()
  } catch (error) {
    if (error instanceof ApiClientError) {
      if (error.statusCode === 401)
        redirect(`/login?next=${encodeURIComponent(next)}`)
      if (error.statusCode === 403) redirect("/forbidden")
      if (error.statusCode === 404) notFound()
    }
    throw error
  }
}

export function getAdminProfile(next = "/") {
  return adminRead(async () => {
    const { account } = await adminClients()
    const { data } = await account.getProfile()
    if (data.status !== "ACTIVE" || data.role !== "ADMIN") {
      redirect("/forbidden")
    }
    return data
  }, next)
}

export function getAdminData<T>(
  read: (
    client: Awaited<ReturnType<typeof adminClients>>["admin"],
  ) => Promise<T>,
  next?: string,
) {
  return adminRead(async () => read((await adminClients()).admin), next)
}
