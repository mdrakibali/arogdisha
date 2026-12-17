"use client"

import Link from "next/link"
import { ChevronDown, LogOut, User } from "lucide-react"

import type { DemoAuthUser } from "@/lib/demo-auth"
import { ACCOUNT_NAV_ITEMS } from "@/mocks/account.mock"
import { Button, LinkButton } from "@arogdisha/ui/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@arogdisha/ui/components/ui/dropdown-menu"

type NavbarUserMenuProps = {
  readonly user: DemoAuthUser | null
  readonly onLogout: () => void
}

export function NavbarUserMenu({ user, onLogout }: NavbarUserMenuProps) {
  if (!user) {
    return (
      <LinkButton
        href="/login"
        variant="action"
        size="sm"
        className="hidden sm:inline-flex"
      >
        লগইন
      </LinkButton>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="hidden gap-2 rounded-full border-border px-2.5 text-primary sm:inline-flex"
            aria-label="ব্যবহারকারী মেনু"
          />
        }
      >
        <span className="flex size-6 items-center justify-center rounded-full bg-accent text-primary">
          <User className="size-3.5" aria-hidden="true" />
        </span>
        <span className="max-w-28 truncate text-sm font-semibold">
          {user.name}
        </span>
        <ChevronDown className="size-4" aria-hidden="true" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56">
        <div className="px-3 py-2">
          <p className="truncate text-sm font-semibold text-primary">
            {user.name}
          </p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>
        <DropdownMenuSeparator />
        {ACCOUNT_NAV_ITEMS.map((item) => (
          <DropdownMenuItem key={item.id} render={<Link href={item.href} />}>
            {item.label}
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem render={<Link href="/contribute" />}>
          + নতুন তথ্য যোগ করুন
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={onLogout}
          className="text-destructive focus:text-destructive"
        >
          <LogOut className="mr-2 size-4" aria-hidden="true" />
          <span>লগ আউট</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

