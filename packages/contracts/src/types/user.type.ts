import type { z } from "zod"

import type { ManagedUserAccountTypeSchema } from "../validators/user.validator"

export type ManagedUserAccountType = z.infer<
  typeof ManagedUserAccountTypeSchema
>
