import { AdminFileUploadResponseSchema } from "@arogdisha/contracts"
import { z } from "zod"

import { envelopeOf } from "./envelope"
import { apiErrorOf, createApiClient, type ApiClientConfig } from "./client"

const deleteResultSchema = envelopeOf(
  z.object({ id: z.string(), deleted: z.boolean() }),
)

export function createMediaClient(config: ApiClientConfig) {
  const { request } = createApiClient(config)
  const baseUrl = config.baseUrl.replace(/\/$/, "")
  const fetcher = config.fetcher ?? fetch

  async function authorizedFetch(path: string, init: RequestInit = {}) {
    const headers = new Headers(init.headers)
    const bearer = await config.getBearerCredential?.()
    if (bearer) headers.set("Authorization", `Bearer ${bearer}`)
    const response = await fetcher(`${baseUrl}${path}`, {
      ...init,
      headers,
      credentials: bearer ? "omit" : (config.credentials ?? "include"),
      redirect: bearer ? "error" : "follow",
    })
    if (!response.ok) throw await apiErrorOf(response)
    return response
  }

  return {
    getPublicMedia: (id: string) =>
      authorizedFetch(`/api/v1/media/${encodeURIComponent(id)}`),
    /** A JPEG goes in, the person on a transparent ground comes back. */
    cutOutPerson: async (photo: Blob) => {
      const response = await authorizedFetch("/api/v1/donor-card/cutout", {
        method: "POST",
        headers: { "Content-Type": "image/jpeg" },
        body: photo,
      })
      return response.blob()
    },
    getAdminFile: (id: string) =>
      authorizedFetch(`/api/v1/admin/files/${encodeURIComponent(id)}`),
    uploadAdminFile: async (file: Blob, purpose: string) => {
      const body = new FormData()
      const name = file instanceof File && file.name ? file.name : "upload"
      body.set("file", file, name)
      body.set("purpose", purpose)
      const response = await authorizedFetch("/api/v1/admin/files/upload", {
        method: "POST",
        body,
      })
      return envelopeOf(AdminFileUploadResponseSchema).parse(
        await response.json(),
      ).data
    },
    deleteAdminFile: (id: string) =>
      request(
        `/api/v1/admin/files/${encodeURIComponent(id)}`,
        deleteResultSchema,
        { method: "DELETE" },
      ),
  }
}
