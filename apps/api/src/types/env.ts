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
  TURNSTILE_SECRET_KEY?: string
  BETTER_AUTH_SECRET?: string
  BETTER_AUTH_URL?: string
  GOOGLE_CLIENT_ID?: string
  GOOGLE_CLIENT_SECRET?: string
  WEB_APP_URL?: string
  ADMIN_APP_URL?: string
  MOBILE_AUTH_CALLBACK_URLS?: string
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
