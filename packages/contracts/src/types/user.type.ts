import type { z } from "zod"

import type {
  ManagedUserAccountTypeSchema,
  MeDelegationSchema,
  MeUserDtoSchema,
  UpdateMeSchema,
} from "../validators/user.validator"

export type ManagedUserAccountType = z.infer<
  typeof ManagedUserAccountTypeSchema
>
export type MeDelegation = z.infer<typeof MeDelegationSchema>
export type MeUserDto = z.infer<typeof MeUserDtoSchema>
export type UpdateMeInput = z.infer<typeof UpdateMeSchema>
