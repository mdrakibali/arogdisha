"use client"

import { createContext, useContext, useEffect, type ReactNode } from "react"

import { loadSavedItems } from "@/hooks/use-saved-items"

const AccountNameContext = createContext<string | null>(null)
const AccountPhotoContext = createContext<string | null>(null)

export function AccountProvider({
  name,
  image,
  children,
}: {
  /** Null for a visitor who is not signed in. */
  readonly name: string | null
  readonly image: string | null
  readonly children: ReactNode
}) {
  const signedIn = name !== null
  useEffect(() => {
    if (signedIn) void loadSavedItems()
  }, [signedIn])
  return (
    <AccountNameContext value={name}>
      <AccountPhotoContext value={image}>{children}</AccountPhotoContext>
    </AccountNameContext>
  )
}

export const useAccountName = () => useContext(AccountNameContext)
export const useAccountPhoto = () => useContext(AccountPhotoContext)
export const useSignedIn = () => useAccountName() !== null
