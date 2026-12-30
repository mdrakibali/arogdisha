import type { AccountStatus, UserRole } from "@arogdisha/contracts"

import type { Database } from "../db"

export interface AuthUser {
  id: string
  name: string
  email: string
  emailVerified: boolean
  image?: string | null
  role: UserRole
  status: AccountStatus
  createdAt: Date
  updatedAt: Date
}

export interface AuthSession {
  id: string
  userId: string
  expiresAt: Date
}

export interface Bindings {
  APP_ENV?: string
  APP_NAME?: string
  API_VERSION?: string
  LOG_LEVEL?: string
  CORS_ALLOWED_ORIGINS?: string
  DATABASE_URL?: string
  HYPERDRIVE?: Hyperdrive
  R2_BUCKET?: R2Bucket
  R2_PUBLIC_URL?: string
  CACHE?: KVNamespace
  LIMIT_DIRECTORY?: RateLimit
  LIMIT_SEARCH?: RateLimit
  LIMIT_EMERGENCY?: RateLimit
  LIMIT_AUTH?: RateLimit
  LIMIT_REVIEW?: RateLimit
  LIMIT_CONTRIBUTION?: RateLimit
  LIMIT_CORRECTION?: RateLimit
  LIMIT_UPLOAD?: RateLimit
  LIMIT_ADMIN_READ?: RateLimit
  LIMIT_ADMIN_WRITE?: RateLimit
  LIMIT_MOBILE_START?: RateLimit
  LIMIT_MOBILE_EXCHANGE?: RateLimit
  LIMIT_ASSISTANT?: RateLimit
  LIMIT_ASSISTANT_TOTAL?: RateLimit
  LIMIT_CUTOUT?: RateLimit
  AI?: Ai
  IMAGES?: ImagesBinding
  TURNSTILE_SECRET_KEY?: string
  TURNSTILE_HOSTNAMES?: string
  BETTER_AUTH_SECRET?: string
  BETTER_AUTH_URL?: string
  GOOGLE_CLIENT_ID?: string
  GOOGLE_CLIENT_SECRET?: string
  WEB_APP_URL?: string
  ADMIN_APP_URL?: string
  MOBILE_AUTH_CALLBACK_URLS?: string
  MOBILE_AUTH_APP_LINK?: string
}

export interface Variables {
  requestId: string
  db?: Database
  user?: AuthUser
  session?: AuthSession
}

export interface AppContext {
  Bindings: Bindings
  Variables: Variables
}
