export interface DemoAuthUser {
  readonly name: string
  readonly email: string
}

export const DEMO_AUTH_STORAGE_KEY = "arogdisha_demo_user"
export const DEMO_AUTH_EVENT = "arogdisha-demo-auth-change"

export const DEFAULT_DEMO_USER: DemoAuthUser = {
  name: "মো. রাকিবুল ইসলাম",
  email: "rakib.demo@arogdisha.org",
}

let cachedRaw: string | null | undefined
let cachedUser: DemoAuthUser | null = null

export function getDemoAuthUser(): DemoAuthUser | null {
  if (typeof window === "undefined") return null

  try {
    const raw = window.localStorage.getItem(DEMO_AUTH_STORAGE_KEY)
    if (raw === cachedRaw) return cachedUser
    cachedRaw = raw
    cachedUser = raw ? (JSON.parse(raw) as DemoAuthUser) : null
    return cachedUser
  } catch {
    return null
  }
}

export function signInDemoUser(user: DemoAuthUser = DEFAULT_DEMO_USER): void {
  if (typeof window === "undefined") return

  const serialized = JSON.stringify(user)
  window.localStorage.setItem(DEMO_AUTH_STORAGE_KEY, serialized)
  cachedRaw = serialized
  cachedUser = user
  window.dispatchEvent(new Event(DEMO_AUTH_EVENT))
}

export function signOutDemoUser(): void {
  if (typeof window === "undefined") return

  window.localStorage.removeItem(DEMO_AUTH_STORAGE_KEY)
  cachedRaw = null
  cachedUser = null
  window.dispatchEvent(new Event(DEMO_AUTH_EVENT))
}

