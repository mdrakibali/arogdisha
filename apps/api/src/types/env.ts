export interface Bindings {
  APP_ENV?: string
  CORS_ALLOWED_ORIGINS?: string
}

export interface Variables {
  requestId: string
}

export interface AppContext {
  Bindings: Bindings
  Variables: Variables
}

