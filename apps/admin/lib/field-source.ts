import "server-only"

import { AdminSourceInputSchema } from "@arogdisha/contracts"

import type { adminClients } from "@/lib/api-client"

type AdminClient = Awaited<ReturnType<typeof adminClients>>["admin"]

/** Saves the typed source note of a form. No note means no new source. */
export async function createFieldSource(
  admin: AdminClient,
  name: string,
  notes: string,
) {
  if (!notes) return undefined
  const { data } = await admin.createSource(
    AdminSourceInputSchema.parse({
      sourceType: "FIELD_VERIFICATION",
      name: name.slice(0, 160),
      notes,
    }),
  )
  return data.id
}
