"use client"

import Link from "next/link"
import {
  Droplets,
  LayoutList,
  Megaphone,
  MessageCircleQuestion,
  UserRound,
} from "lucide-react"
import { cn } from "cn"

import { useSignedIn } from "@/components/shared/account-provider"

export type FeedView = "all" | "QUESTION" | "BLOOD" | "NOTICE" | "mine"

const VIEWS = [
  { id: "all", label: "সব পোস্ট", href: "/community", icon: LayoutList },
  {
    id: "QUESTION",
    label: "প্রশ্ন",
    href: "/community?kind=QUESTION",
    icon: MessageCircleQuestion,
  },
  {
    id: "BLOOD",
    label: "রক্ত লাগবে",
    href: "/community?kind=BLOOD",
    icon: Droplets,
  },
  {
    id: "NOTICE",
    label: "খবর",
    href: "/community?kind=NOTICE",
    icon: Megaphone,
  },
  {
    id: "mine",
    label: "আমার পোস্ট",
    href: "/community?view=mine",
    icon: UserRound,
  },
] as const

/** A column beside the feed on a computer, a row above it on a phone. */
export function CommunityRail({ view }: { readonly view: FeedView }) {
  const signedIn = useSignedIn()
  return (
    <div className="min-w-0 lg:sticky lg:top-32 lg:self-start">
      <nav
        aria-label="পোস্টের ধরন"
        className="flex gap-1 overflow-x-auto [scrollbar-width:none] lg:flex-col lg:overflow-visible"
      >
        {VIEWS.filter(({ id }) => id !== "mine" || signedIn).map(
          ({ id, label, href, icon: Icon }) => (
            <Link
              key={id}
              href={href}
              aria-current={id === view ? "page" : undefined}
              className={cn(
                "flex min-h-11 shrink-0 items-center gap-3 rounded-lg px-3 text-base font-medium whitespace-nowrap transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none",
                id === view
                  ? "bg-accent font-semibold text-primary"
                  : "text-foreground hover:bg-accent/60",
              )}
            >
              <Icon
                className="hidden size-5 text-action lg:block"
                aria-hidden="true"
              />
              {label}
            </Link>
          ),
        )}
      </nav>
    </div>
  )
}
