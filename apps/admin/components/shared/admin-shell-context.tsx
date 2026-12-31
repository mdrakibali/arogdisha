"use client"

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import type { UserRole } from "@arogdisha/contracts"

export type AdminShellUser = {
  readonly name: string
  readonly image?: string | null
  readonly role: UserRole
}

export type AdminNavBadgeCounts = {
  readonly submissions: number
  readonly reviews: number
  readonly community: number
  readonly verification: number
}

type AdminShellMeta = {
  readonly user: AdminShellUser | null
  readonly counts: AdminNavBadgeCounts | null
}

type AdminShellMetaContextValue = {
  readonly meta: AdminShellMeta
  readonly setMeta: (next: AdminShellMeta) => void
}

const EMPTY_META: AdminShellMeta = { user: null, counts: null }

const AdminShellMetaContext = createContext<AdminShellMetaContextValue>({
  meta: EMPTY_META,
  setMeta: () => {},
})

export function AdminShellMetaProvider({
  children,
}: {
  readonly children: ReactNode
}) {
  const [meta, setMeta] = useState<AdminShellMeta>(EMPTY_META)
  return (
    <AdminShellMetaContext.Provider value={{ meta, setMeta }}>
      {children}
    </AdminShellMetaContext.Provider>
  )
}

export function AdminShellMetaSync({
  user,
  counts,
}: {
  readonly user: AdminShellUser
  readonly counts: AdminNavBadgeCounts | null
}) {
  const { setMeta } = useContext(AdminShellMetaContext)
  const submissions = counts?.submissions
  const reviews = counts?.reviews
  const community = counts?.community
  const verification = counts?.verification

  useEffect(() => {
    setMeta({
      user: { name: user.name, image: user.image ?? null, role: user.role },
      counts:
        submissions === undefined ||
        reviews === undefined ||
        community === undefined ||
        verification === undefined
          ? null
          : { submissions, reviews, community, verification },
    })
  }, [
    setMeta,
    user.name,
    user.image,
    user.role,
    submissions,
    reviews,
    community,
    verification,
  ])

  return null
}

export function useAdminShellMeta(): AdminShellMeta {
  return useContext(AdminShellMetaContext).meta
}
