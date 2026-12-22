import "server-only"

import { notFound } from "next/navigation"
import { z } from "zod"
import { getAdminData } from "@/services/session.service"

export function getDoctorEditor(id?: string) {
  if (id && !z.uuid().safeParse(id).success) notFound()
  return getAdminData(async (api) => {
    const [specialties, record] = await Promise.all([
      api.listSpecialties(), id ? api.getDoctor(id) : undefined,
    ])
    return { specialties: specialties.data, initialData: record?.data }
  }, id ? `/doctors/${id}` : "/doctors/new")
}
