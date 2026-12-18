export const USER_ROLES = [
  "USER",
  "TRUSTED_CONTRIBUTOR",
  "VERIFIER",
  "MODERATOR",
  "ADMIN",
] as const

export type UserRole = (typeof USER_ROLES)[number]

export const ACCOUNT_STATUSES = ["ACTIVE", "SUSPENDED"] as const
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number]

export const PERMISSIONS = [
  "profile:read",
  "profile:update",
  "contribution:create",
  "contribution:manage_own",
  "review:create",
  "directory:manage",
  "doctor:manage",
  "test_price:manage",
  "verification:execute",
  "moderation:review",
  "moderation:submission",
  "user:manage",
  "role:delegate",
  "audit:read",
] as const

export type Permission = (typeof PERMISSIONS)[number]

export const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  USER: [
    "profile:read",
    "profile:update",
    "contribution:create",
    "contribution:manage_own",
    "review:create",
  ],
  TRUSTED_CONTRIBUTOR: [
    "profile:read",
    "profile:update",
    "contribution:create",
    "contribution:manage_own",
    "review:create",
  ],
  VERIFIER: [
    "profile:read",
    "profile:update",
    "contribution:create",
    "contribution:manage_own",
    "review:create",
    "test_price:manage",
    "verification:execute",
  ],
  MODERATOR: [
    "profile:read",
    "profile:update",
    "contribution:create",
    "contribution:manage_own",
    "review:create",
    "directory:manage",
    "doctor:manage",
    "test_price:manage",
    "verification:execute",
    "moderation:review",
    "moderation:submission",
  ],
  ADMIN: [...PERMISSIONS],
}

