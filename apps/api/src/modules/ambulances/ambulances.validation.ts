import { AmbulanceListQuerySchema } from "@arogdisha/contracts"
import type { z } from "zod"

export { AmbulanceListQuerySchema }

export type AmbulanceListQuery = z.output<typeof AmbulanceListQuerySchema>
