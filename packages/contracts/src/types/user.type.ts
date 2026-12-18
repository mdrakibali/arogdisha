import type { z } from "zod"

import type {
  ManagedUserAccountTypeSchema,
  MeUserDtoSchema,
  UpdateMeSchema,
} from "../validators/user.validator"

export type ManagedUserAccountType = z.infer<
  typeof ManagedUserAccountTypeSchema
>
export type MeUserDto = z.infer<typeof MeUserDtoSchema>
export type UpdateMeInput = z.infer<typeof UpdateMeSchema>
