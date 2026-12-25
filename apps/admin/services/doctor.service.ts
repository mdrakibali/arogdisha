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
      const [specialties, facilities, record] = await Promise.all([
        api.listSpecialties(),
        api.lookupPriceFacilities({ limit: 50 }),
        id ? api.getDoctor(id) : undefined,
      ])
      return {
        specialties: specialties.data,
        facilities: facilities.data,
        initialData: record?.data,
      }
    },
    identity ? `/doctors/${encodeURIComponent(identity)}` : "/doctors/new",
  )
}
