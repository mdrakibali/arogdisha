export interface Bindings {
  APP_ENV?: string
  CORS_ALLOWED_ORIGINS?: string
  DATABASE_URL?: string
  HYPERDRIVE?: Hyperdrive
  TURNSTILE_SECRET_KEY?: string
}

export interface Variables {
  requestId: string
}

export interface AppContext {
  Bindings: Bindings
  Variables: Variables
}
