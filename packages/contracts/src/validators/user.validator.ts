import { z } from "zod"

import {
  ACCOUNT_STATUSES,
  PERMISSIONS,
  USER_ROLES,
} from "../constants/auth.constant"

export const ManagedUserAccountTypeSchema = z.enum([
  "public",
  "trusted_verifier",
  "institution_rep",
  "admin",
])

export const UserRoleSchema = z.enum(USER_ROLES)
export const AccountStatusSchema = z.enum(ACCOUNT_STATUSES)
export const PermissionSchema = z.enum(PERMISSIONS)

export const MeDelegationSchema = z
  .object({
    delegatedRole: UserRoleSchema,
    upazilaSlug: z.string().nullable(),
    category: z.string().nullable(),
    expiresAt: z.iso.datetime().nullable(),
  })
  .strict()

export const MeUserDtoSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    email: z.email(),
    image: z.string().nullable().optional(),
    role: UserRoleSchema,
    status: AccountStatusSchema,
    permissions: z.array(PermissionSchema),
    /** Active scoped delegations (for example a USER acting as a moderator). */
    delegations: z.array(MeDelegationSchema).optional(),
    createdAt: z.iso.datetime(),
  })
  .strict()

export const UpdateMeSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, { error: "নাম অন্তত ২ অক্ষরের হতে হবে।" })
      .max(80, { error: "নাম সর্বোচ্চ ৮০ অক্ষরের হতে পারবে।" }),
  })
  .strict()
