"use client"

import { useCallback } from "react"
import { useRouter } from "next/navigation"

import { endSession } from "@/lib/auth-client"

/** Signs out and opens the login page in place, without a page reload. */
export function useSignOut() {
  const router = useRouter()
  return useCallback(async () => {
    if (!(await endSession())) return false
    // The login page then asks for the menu again, without the account.
    router.replace("/login")
    return true
  }, [router])
}
