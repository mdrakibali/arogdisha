import { z } from "zod"

export const ManagedUserAccountTypeSchema = z.enum(["admin", "user"])
