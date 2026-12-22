import type {
  AdminAmbulanceItem,
  AdminDoctorListItem,
  AdminFacilityListItem,
  AdminMedicalTestItem,
  AdminSpecialtyItem,
  AdminTestPriceItemSchema,
} from "@arogdisha/contracts"
import type { z } from "zod"

export type AdminDirectoryEntity =
  | AdminDoctorListItem
  | AdminFacilityListItem
  | AdminAmbulanceItem
  | AdminSpecialtyItem
  | AdminMedicalTestItem
  | z.output<typeof AdminTestPriceItemSchema>
