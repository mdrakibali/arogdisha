"use client"

import { createContext, useContext, useEffect, type ReactNode } from "react"

import { loadSavedItems } from "@/hooks/use-saved-items"

const SignedInContext = createContext(false)

export function AccountProvider({
  signedIn,
  children,
}: {
  readonly signedIn: boolean
  readonly children: ReactNode
}) {
  useEffect(() => {
    if (signedIn) void loadSavedItems()
  }, [signedIn])
  return <SignedInContext value={signedIn}>{children}</SignedInContext>
}

export const useSignedIn = () => useContext(SignedInContext)
