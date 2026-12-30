"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import {
  Bookmark,
  ChevronRight,
  Droplets,
  type LucideIcon,
  Pencil,
  ShieldCheck,
} from "lucide-react"
import type { MeUserDto } from "@arogdisha/contracts"

import { updateProfileAction } from "@/actions/account.action"
import { ActionForm } from "@/components/shared/action-form"
import { PersonPhoto } from "@/components/shared/person-photo"
import { ACCOUNT_QUICK_LINKS } from "@/constants/account.constant"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { createInitialFormState } from "@arogdisha/ui/lib/form-data"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"

const QUICK_LINK_ICONS: Record<
  (typeof ACCOUNT_QUICK_LINKS)[number]["id"],
  LucideIcon
> = {
  saved: Bookmark,
  donor: Droplets,
}

export function AccountProfileClient({
  profile,
}: {
  profile: Pick<MeUserDto, "name" | "email" | "image">
}) {
  const { name, email, image } = profile
  const [editing, setEditing] = useState(false)
  const [state, formAction, pending] = useActionState(
    updateProfileAction,
    createInitialFormState(),
  )
  const currentName = state.success ? (state.inputs?.displayName ?? name) : name

  return (
    <div className="space-y-5">
      <section
        aria-label="প্রোফাইল পরিচিতি"
        className="rounded-xl border border-border bg-card p-4 sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
            <PersonPhoto
              name={currentName}
              image={image}
              className="size-14 text-lg sm:size-16 sm:text-xl"
            />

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
              <span className="hidden sm:inline">এডিট</span>
            </Button>
          ) : null}
        </div>

        {editing ? (
          <ActionForm
            action={formAction}
            state={state}
            className="mt-5 space-y-4 border-t border-border pt-5"
          >
            <FormInput
              id="account-display-name"
              name="displayName"
              label="নাম"
              defaultValue={state.inputs?.displayName ?? currentName}
              error={state.errors?.displayName}
              placeholder="আপনার নাম"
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
                label="সেভ করুন"
                pendingLabel="সেভ হচ্ছে..."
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
          </ActionForm>
        ) : (
          <p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
            নাম ও ইমেইল Google অ্যাকাউন্ট থেকে সংযুক্ত। এটি কোনো রোগীর মেডিকেল
            প্রোফাইল নয়।
          </p>
        )}
      </section>

      <section aria-label="আমার অন্যান্য তথ্য">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
          {ACCOUNT_QUICK_LINKS.map((item) => {
            const Icon = QUICK_LINK_ICONS[item.id]
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-action/40 hover:bg-muted/40"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-action">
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
