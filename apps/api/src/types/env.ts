import type { Database } from "../db"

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
}

export interface Variables {
  requestId: string
  db?: Database
}

export interface AppContext {
  Bindings: Bindings
  Variables: Variables
}
