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
        <p role="alert" className="container py-2 text-sm text-destructive">
          লগ আউট করা যায়নি। আবার চেষ্টা করুন।
        </p>
      ) : null}

      <section
        aria-labelledby="account-page-heading"
        className="bg-muted py-5 sm:py-9"
      >
        <div className="container space-y-2 sm:space-y-3">
          <nav
            aria-label="ব্রেডক্রাম্ব"
            className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground sm:text-base"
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
            className="text-2xl font-bold leading-tight text-primary sm:text-4xl"
          >
            {title}
          </h1>
          <p className="text-sm text-muted-foreground sm:text-lg">
            {description}
          </p>
        </div>
      </section>

      <section className="py-5 sm:py-10">
        <div className="container grid items-start gap-5 lg:grid-cols-12 lg:gap-6">
          <nav
            aria-label="অ্যাকাউন্ট মেনু"
            className="-mx-4 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 lg:hidden"
          >
            {ACCOUNT_NAV_ITEMS.map((item) => {
              const isActive = item.id === activeId
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-10 shrink-0 items-center rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors",
                    isActive
                      ? "border-action bg-accent font-semibold text-primary"
                      : "border-border bg-background text-muted-foreground hover:text-primary",
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
            <Link
              href="/contribute"
              className="inline-flex min-h-10 shrink-0 items-center rounded-full border border-dashed border-action/60 bg-background px-4 text-sm font-semibold whitespace-nowrap text-action"
            >
              + তথ্য যোগ
            </Link>
          </nav>

          <aside
            aria-label="অ্যাকাউন্ট সাইডবার"
            className="hidden space-y-3 rounded-lg border border-border bg-card p-5 lg:sticky lg:top-24 lg:col-span-3 lg:block"
          >
            <h2 className="text-lg font-bold text-primary">আমার অ্যাকাউন্ট</h2>

            <nav className="flex flex-col gap-1">
              <Link
                href="/contribute"
                className="rounded-lg bg-muted/70 px-3 py-2 text-sm font-semibold text-action hover:bg-accent"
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
                      "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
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

            <div className="border-t border-border pt-3">
              <ConfirmActionDialog
                trigger={
                  <Button
                    type="button"
                    variant="outline"
                    size="default"
                    className="w-full rounded-lg text-primary"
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

          <div className="space-y-4 lg:col-span-9 lg:space-y-5">{children}</div>
        </div>
      </section>
    </div>
  )
}
