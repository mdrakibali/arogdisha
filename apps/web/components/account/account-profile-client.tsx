"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import {
  ChevronRight,
  FilePlus2,
  MessageSquareText,
  Pencil,
  PlusCircle,
  Settings,
  ShieldCheck,
} from "lucide-react"
import type { MeUserDto } from "@arogdisha/contracts"

import { updateProfileAction } from "@/actions/account.action"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { createInitialFormState } from "@arogdisha/ui/lib/form-data"
import { Avatar, AvatarFallback } from "@arogdisha/ui/components/ui/avatar"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"

const QUICK_LINKS = [
  {
    href: "/contribute",
    title: "তথ্য যোগ করুন",
    subtitle: "নতুন ডাক্তার বা প্রতিষ্ঠান",
    icon: PlusCircle,
    highlight: true,
  },
  {
    href: "/account/contributions",
    title: "আমার অবদান",
    subtitle: "জমা দেওয়া তথ্যের অবস্থা",
    icon: FilePlus2,
  },
  {
    href: "/account/reviews",
    title: "আমার রিভিউ",
    subtitle: "প্রকাশিত ও পর্যালোচনাধীন",
    icon: MessageSquareText,
  },
  {
    href: "/account/settings",
    title: "সেটিংস ও সেশন",
    subtitle: "নিরাপত্তা ও গোপনীয়তা",
    icon: Settings,
  },
] as const

export function AccountProfileClient({
  profile,
}: {
  profile: Pick<MeUserDto, "name" | "email">
}) {
  const { name, email } = profile
  const [editing, setEditing] = useState(false)
  const [state, formAction, pending] = useActionState(
    updateProfileAction,
    createInitialFormState(),
  )
  const currentName = state.success ? (state.inputs?.displayName ?? name) : name
  const initials = currentName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")

  return (
    <div className="space-y-5">
      <section
        aria-label="প্রোফাইল পরিচিতি"
        className="rounded-xl border border-border bg-card p-4 sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
            <Avatar className="size-14 shrink-0 border border-border bg-accent sm:size-16">
              <AvatarFallback className="bg-accent text-lg font-bold text-primary sm:text-xl">
                {initials || "উ"}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-lg font-bold text-primary sm:text-xl">
                  {currentName}
                </h2>
                <Badge
                  variant="secondary"
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
                >
                  <ShieldCheck
                    className="size-3 text-action"
                    aria-hidden="true"
                  />
                  Google
                </Badge>
              </div>
              <p className="truncate text-sm text-muted-foreground">{email}</p>
            </div>
          </div>

          {!editing ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditing(true)}
              className="min-h-9 shrink-0 gap-1.5 rounded-lg text-primary"
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">সম্পাদনা</span>
            </Button>
          ) : null}
        </div>

        {editing ? (
          <form
            noValidate
            action={formAction}
            className="mt-5 space-y-4 border-t border-border pt-5"
          >
            <FormInput
              id="account-display-name"
              name="displayName"
              label="নাম"
              defaultValue={state.inputs?.displayName ?? currentName}
              error={state.errors?.displayName}
              required
            />

            <FormInput
              id="account-email"
              name="email"
              label="ইমেইল"
              value={email}
              readOnly
              disabled
            />

            <FormAlert state={state} />

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <SubmitButton
                pending={pending}
                label="সংরক্ষণ করুন"
                pendingLabel="সংরক্ষণ হচ্ছে..."
                size="default"
                className="min-h-11 rounded-lg sm:w-auto"
              />
              <Button
                type="button"
                variant="outline"
                size="default"
                className="min-h-11 rounded-lg sm:w-auto"
                onClick={() => setEditing(false)}
              >
                বাতিল
              </Button>
            </div>
          </form>
        ) : (
          <p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
            নাম ও ইমেইল Google অ্যাকাউন্ট থেকে সংযুক্ত। এটি কোনো রোগীর মেডিকেল
            প্রোফাইল নয়।
          </p>
        )}
      </section>

      <section aria-labelledby="account-quick-links" className="space-y-3">
        <h3
          id="account-quick-links"
          className="text-sm font-semibold text-muted-foreground"
        >
          দ্রুত অ্যাক্সেস
        </h3>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
          {QUICK_LINKS.map((item) => {
            const Icon = item.icon
            const isHighlight = "highlight" in item && item.highlight
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  isHighlight
                    ? "group flex items-center justify-between gap-3 rounded-xl border border-action/30 bg-accent/60 p-4 transition-colors hover:border-action hover:bg-accent"
                    : "group flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-action/40 hover:bg-muted/40"
                }
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={
                      isHighlight
                        ? "flex size-10 shrink-0 items-center justify-center rounded-lg bg-action text-action-foreground"
                        : "flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-action"
                    }
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-primary sm:text-[15px]">
                      {item.title}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
                <ChevronRight
                  className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                  aria-hidden="true"
                />
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}
