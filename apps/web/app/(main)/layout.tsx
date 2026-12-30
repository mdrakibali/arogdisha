import { headers } from "next/headers"
import { redirect } from "next/navigation"
import {
  checkContributionPageEntry,
  checkPublicPageEntry,
} from "@/services/page-entry.service"
import type { ReactNode } from "react"

import { AccountProvider } from "@/components/shared/account-provider"
import { FooterSlot } from "@/components/shared/footer-slot"
import { PublicFooter } from "@/components/shared/public-footer"
import { getCurrentProfile } from "@/services/account.service"
import { PublicNavbar } from "@/components/shared/public-navbar"

type MainLayoutProps = { children: ReactNode }

export default async function MainLayout({ children }: MainLayoutProps) {
  const incoming = await headers()
  const route = incoming.get("x-arogdisha-route") ?? "/"
  const pathname = route.split("?")[0]
  const [session] = await Promise.all([
    getCurrentProfile().catch(() => null),
    // This layout settles HTTP not-found before a child can flush its skeleton.
    // Route services still check the response during the actual render.
    incoming.get("x-arogdisha-document") === "1"
      ? checkPublicPageEntry(pathname)
      : undefined,
  ])
  const protectedRoute =
    pathname === "/account" ||
    pathname.startsWith("/account/") ||
    pathname === "/corrections" ||
    pathname === "/blood-donation/join" ||
    pathname.startsWith("/contribute/")
  if (protectedRoute && session?.status === "signed-out") {
    redirect(`/login?next=${encodeURIComponent(route)}`)
  }
  if (
    session?.status === "active" &&
    incoming.get("x-arogdisha-document") === "1"
  ) {
    await checkContributionPageEntry(pathname)
  }
  const user =
    session?.status === "active"
      ? {
          name: session.profile.name,
          email: session.profile.email,
          image: session.profile.image,
        }
      : null
  return (
    <AccountProvider name={user?.name ?? null} image={user?.image ?? null}>
      <div className="flex min-h-screen w-full min-w-0 flex-col overflow-x-clip pb-16 lg:pb-0">
        <PublicNavbar user={user} />
        <main id="main-content" className="min-w-0 flex-1">
          {children}
        </main>
        <FooterSlot>
          <PublicFooter />
        </FooterSlot>
      </div>
    </AccountProvider>
  )
}
