"use client"

import { useCallback } from "react"
import { useRouter } from "next/navigation"

import { endSession } from "@/lib/auth-client"

/** Ends the session and shows the login page in place. Gives `false` when it failed. */
export function useSignOut() {
  const router = useRouter()
  return useCallback(async () => {
    if (!(await endSession())) return false
    router.replace("/login")
    return true
  }, [router])
}
