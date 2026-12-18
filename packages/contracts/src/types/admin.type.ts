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
