import "server-only"

import { notFound } from "next/navigation"
import { z } from "zod"
import { getAdminData } from "@/services/session.service"

export function getDoctorEditor(identity?: string) {
  return getAdminData(
    async (api) => {
      const id =
        !identity || z.uuid().safeParse(identity).success
          ? identity
          : (
              await api.listDoctors({
                slug: z.string().trim().min(1).max(160).parse(identity),
                limit: 1,
              })
            ).data[0]?.id
      if (identity && !id) notFound()
      const [specialties, record] = await Promise.all([
        api.listSpecialties(),
        id ? api.getDoctor(id) : undefined,
      ])
      return { specialties: specialties.data, initialData: record?.data }
    },
    identity ? `/doctors/${encodeURIComponent(identity)}` : "/doctors/new",
  )
}
