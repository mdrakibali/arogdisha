import type { z } from "zod"

import type {
  AdminAmbulanceInputSchema,
  AdminChamberInputSchema,
  AdminDoctorInputSchema,
  AdminDoctorUpdateSchema,
  AdminEmergencyContactInputSchema,
  AdminFacilityInputSchema,
  AdminFacilityUpdateSchema,
  AdminMedicalTestInputSchema,
  AdminSpecialtyInputSchema,
  AdminTestPriceUpsertSchema,
} from "../validators/admin-directory.validator"
import type {
  AdminAmbulanceItemSchema,
  AdminAmbulanceListQuerySchema,
  AdminAmbulanceUpdateSchema,
  AdminArchiveResultSchema,
  AdminChamberDeactivateResultSchema,
  AdminChamberItemSchema,
  AdminChamberUpdateSchema,
  AdminDoctorDetailSchema,
  AdminDoctorListItemSchema,
  AdminDoctorListQuerySchema,
  AdminFacilityDetailSchema,
  AdminFacilityListItemSchema,
  AdminFacilityListQuerySchema,
  AdminMedicalTestItemSchema,
  AdminMedicalTestUpdateSchema,
  AdminSpecialtyItemSchema,
  AdminSpecialtyUpdateSchema,
} from "../validators/admin-directory-read.validator"
import type {
  AdminAuditEventItemSchema,
  AdminDashboardSummarySchema,
  AdminFileUploadResponseSchema,
  AdminModerationReasonSchema,
  AdminRoleDelegationInputSchema,
  AdminSourceInputSchema,
  AdminUserRoleUpdateSchema,
  AdminUserStatusUpdateSchema,
  AdminUserSummarySchema,
  AdminVerificationInputSchema,
} from "../validators/admin-governance.validator"

export type AdminSpecialtyInput = z.infer<typeof AdminSpecialtyInputSchema>
export type AdminDoctorInput = z.infer<typeof AdminDoctorInputSchema>
export type AdminDoctorUpdate = z.infer<typeof AdminDoctorUpdateSchema>
export type AdminChamberInput = z.infer<typeof AdminChamberInputSchema>
export type AdminFacilityInput = z.infer<typeof AdminFacilityInputSchema>
export type AdminFacilityUpdate = z.infer<typeof AdminFacilityUpdateSchema>
export type AdminMedicalTestInput = z.infer<typeof AdminMedicalTestInputSchema>
export type AdminTestPriceUpsert = z.infer<typeof AdminTestPriceUpsertSchema>
export type AdminAmbulanceInput = z.infer<typeof AdminAmbulanceInputSchema>
export type AdminEmergencyContactInput = z.infer<
  typeof AdminEmergencyContactInputSchema
>
export type AdminAuditEventItem = z.infer<typeof AdminAuditEventItemSchema>
export type AdminDashboardSummary = z.infer<typeof AdminDashboardSummarySchema>
export type AdminSourceInput = z.infer<typeof AdminSourceInputSchema>
export type AdminVerificationInput = z.infer<
  typeof AdminVerificationInputSchema
>
export type AdminModerationReason = z.infer<typeof AdminModerationReasonSchema>
export type AdminUserSummary = z.infer<typeof AdminUserSummarySchema>
export type AdminUserStatusUpdate = z.infer<typeof AdminUserStatusUpdateSchema>
export type AdminUserRoleUpdate = z.infer<typeof AdminUserRoleUpdateSchema>
export type AdminRoleDelegationInput = z.infer<
  typeof AdminRoleDelegationInputSchema
>
export type AdminFileUploadResponse = z.infer<
  typeof AdminFileUploadResponseSchema
>

export type AdminDoctorListItem = z.infer<typeof AdminDoctorListItemSchema>
export type AdminDoctorDetail = z.infer<typeof AdminDoctorDetailSchema>
export type AdminDoctorListQuery = z.infer<typeof AdminDoctorListQuerySchema>
export type AdminFacilityListItem = z.infer<typeof AdminFacilityListItemSchema>
export type AdminFacilityDetail = z.infer<typeof AdminFacilityDetailSchema>
export type AdminFacilityListQuery = z.infer<
  typeof AdminFacilityListQuerySchema
>
export type AdminAmbulanceItem = z.infer<typeof AdminAmbulanceItemSchema>
export type AdminAmbulanceUpdate = z.infer<typeof AdminAmbulanceUpdateSchema>
export type AdminAmbulanceListQuery = z.infer<
  typeof AdminAmbulanceListQuerySchema
>
export type AdminChamberItem = z.infer<typeof AdminChamberItemSchema>
export type AdminChamberUpdate = z.infer<typeof AdminChamberUpdateSchema>
export type AdminChamberDeactivateResult = z.infer<
  typeof AdminChamberDeactivateResultSchema
>
export type AdminSpecialtyItem = z.infer<typeof AdminSpecialtyItemSchema>
export type AdminSpecialtyUpdate = z.infer<typeof AdminSpecialtyUpdateSchema>
export type AdminMedicalTestItem = z.infer<typeof AdminMedicalTestItemSchema>
export type AdminMedicalTestUpdate = z.infer<
  typeof AdminMedicalTestUpdateSchema
>
export type AdminArchiveResult = z.infer<typeof AdminArchiveResultSchema>
