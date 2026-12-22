"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { cn } from "cn"

import { signOutWeb } from "@/lib/auth-client"
import { ACCOUNT_NAV_ITEMS } from "@/constants/account.constant"
import type { AccountNavId } from "@/types/account.type"
import { Button } from "@arogdisha/ui/components/ui/button"
import { ConfirmActionDialog } from "@arogdisha/ui/components/common/confirm-action-dialog"

type AccountShellProps = {
  readonly activeId: AccountNavId
  readonly breadcrumbLabel: string
  readonly title: string
  readonly description: string
  readonly children: ReactNode
}

export function AccountShell({
  activeId,
  breadcrumbLabel,
  title,
  description,
  children,
}: AccountShellProps) {
  const [logoutError, setLogoutError] = useState(false)

  async function handleLogout() {
    setLogoutError(!(await signOutWeb("/login")))
  }

  return (
    <div className="bg-background">
      {logoutError ? (
        <p role="alert" className="container py-2 text-destructive">
          লগ আউট করা যায়নি। আবার চেষ্টা করুন।
        </p>
      ) : null}
      <section aria-labelledby="account-page-heading" className="bg-muted py-9">
        <div className="container space-y-3.5">
          <nav
            aria-label="ব্রেডক্রাম্ব"
            className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground sm:text-base"
          >
            <Link href="/" className="rounded-sm hover:text-primary">
              হোম
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/account" className="rounded-sm hover:text-primary">
              আমার অ্যাকাউন্ট
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">{breadcrumbLabel}</span>
          </nav>

          <h1
            id="account-page-heading"
            className="text-3xl font-bold leading-tight text-primary sm:text-4xl"
          >
            {title}
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            {description}
          </p>
        </div>
      </section>

      <section className="py-10">
        <div className="container grid items-start gap-6 lg:grid-cols-12">
          <aside
            aria-label="অ্যাকাউন্ট মেনু"
            className="space-y-3 rounded-xl border border-border bg-card p-5 lg:col-span-3"
          >
            <h2 className="text-xl font-bold text-primary">আমার অ্যাকাউন্ট</h2>

            <nav className="flex flex-col gap-1.5">
              <Link
                href="/contribute"
                className="rounded-lg bg-muted/60 px-3 py-2 text-base font-medium text-primary hover:bg-muted"
              >
                + নতুন তথ্য যোগ করুন
              </Link>

              {ACCOUNT_NAV_ITEMS.map((item) => {
                const isActive = item.id === activeId
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "rounded-lg px-3 py-2 text-base font-medium transition-colors",
                      isActive
                        ? "bg-accent font-semibold text-primary"
                        : "text-foreground hover:bg-muted",
                    )}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </nav>

            <div className="pt-2">
              <ConfirmActionDialog
                trigger={
                  <Button
                    type="button"
                    variant="outline"
                    size="default"
                    className="w-full text-primary"
                  >
                    লগ আউট
                  </Button>
                }
                title="লগ আউট করতে চান?"
                description="এই ডিভাইস থেকে আপনার বর্তমান সেশন শেষ হয়ে যাবে। পুনরায় মন্তব্য বা তথ্য জমা দিতে আবার প্রবেশ করতে হবে।"
                confirmLabel="হ্যাঁ, লগ আউট করুন"
                variant="action"
                onConfirm={handleLogout}
              />
            </div>
          </aside>

          <div className="space-y-5 lg:col-span-9">{children}</div>
        </div>
      </section>
    </div>
  )
}
