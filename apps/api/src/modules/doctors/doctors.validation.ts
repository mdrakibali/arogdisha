import { DoctorListQuerySchema as doctorListQuerySchema } from "@arogdisha/contracts"
import type { z } from "zod"

export { doctorListQuerySchema }

export type DoctorListQuery = z.output<typeof doctorListQuerySchema>
