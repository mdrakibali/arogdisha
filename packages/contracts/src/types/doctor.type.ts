import type { z } from "zod"

import type {
  DoctorChamberSlotSchema,
  DoctorChamberSummarySchema,
  DoctorDetailSchema,
  DoctorSummarySchema,
} from "../validators/doctor.validator"

export type DoctorChamberSlot = z.infer<typeof DoctorChamberSlotSchema>
export type DoctorChamberSummary = z.infer<typeof DoctorChamberSummarySchema>
export type DoctorSummary = z.infer<typeof DoctorSummarySchema>
export type DoctorDetail = z.infer<typeof DoctorDetailSchema>

