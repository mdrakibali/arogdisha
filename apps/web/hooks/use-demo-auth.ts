import { useSyncExternalStore } from "react"

import {
  DEMO_AUTH_EVENT,
  getDemoAuthUser,
  type DemoAuthUser,
} from "@/lib/demo-auth"

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {}

  const handleStorage = () => callback()
  window.addEventListener("storage", handleStorage)
  window.addEventListener(DEMO_AUTH_EVENT, handleStorage)

  return () => {
    window.removeEventListener("storage", handleStorage)
    window.removeEventListener(DEMO_AUTH_EVENT, handleStorage)
  }
}

function getServerSnapshot(): DemoAuthUser | null {
  return null
}

export function useDemoAuth(): DemoAuthUser | null {
  return useSyncExternalStore(subscribe, getDemoAuthUser, getServerSnapshot)
}

