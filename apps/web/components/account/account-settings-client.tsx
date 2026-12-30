"use client"

import { startTransition, useActionState, useState } from "react"
import Link from "next/link"
import { ChevronRight, Laptop, LogOut, Shield, Trash2 } from "lucide-react"

import { revokeOtherSessionsAction } from "@/actions/account.action"
import { useSignOut } from "@/hooks/use-sign-out"
import { socialClient, socialErrorMessage } from "@/lib/social-client"
import { ConfirmActionDialog } from "@arogdisha/ui/components/common/confirm-action-dialog"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { createInitialFormState } from "@arogdisha/ui/lib/form-data"
import { Button } from "@arogdisha/ui/components/ui/button"

export function AccountSettingsClient({
  sessions,
}: {
  sessions: readonly { id: string; createdAt: string; expiresAt: string }[]
}) {
  const date = new Intl.DateTimeFormat("bn-BD", {
    dateStyle: "medium",
    timeZone: "Asia/Dhaka",
  })
  const signOut = useSignOut()
  const [message, setMessage] = useState("")
  const [deleting, setDeleting] = useState(false)
  const [state, revoke, pending] = useActionState(
    revokeOtherSessionsAction,
    createInitialFormState(),
  )

  async function handleDelete() {
    setDeleting(true)
    setMessage("")
    try {
      await socialClient.deleteAccount()
      // The session is gone already. This clears its cookie and leaves.
      if (!(await signOut())) window.location.replace("/login")
    } catch (cause) {
      setMessage(socialErrorMessage(cause))
      setDeleting(false)
    }
  }

  async function handleLogout() {
    if (!(await signOut())) setMessage("লগ আউট করা যায়নি। আবার চেষ্টা করুন।")
  }

  return (
    <div className="space-y-5">
      <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
        <Link
          href="/privacy"
          className="group flex min-h-14 items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-muted/40 sm:px-5"
        >
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-action">
              <Shield className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-primary">
                প্রাইভেসি পলিসি
              </p>
              <p className="text-xs text-muted-foreground">
                আপনার জমা দেওয়া তথ্য ও ডেটা ব্যবহারের নিয়ম
              </p>
            </div>
          </div>
          <ChevronRight
            className="size-4 shrink-0 text-muted-foreground group-hover:text-primary"
            aria-hidden="true"
          />
        </Link>

        <div className="space-y-3 px-4 py-4 sm:px-5">
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-action">
              <Laptop className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-primary">
                সক্রিয় সেশন (
                {new Intl.NumberFormat("bn-BD").format(sessions.length)})
              </p>
              <p className="text-xs text-muted-foreground">
                অন্য ডিভাইসে চালু থাকা সেশন বন্ধ করুন
              </p>
            </div>
          </div>

          {sessions.length > 0 ? (
            <ul className="space-y-1.5 rounded-lg border border-border bg-muted/40 px-3 py-2">
              {sessions.map((session) => (
                <li
                  key={session.id}
                  className="text-xs text-muted-foreground sm:text-sm"
                >
                  শুরু: {date.format(new Date(session.createdAt))} · মেয়াদ:{" "}
                  {date.format(new Date(session.expiresAt))}
                </li>
              ))}
            </ul>
          ) : null}

          <ConfirmActionDialog
            trigger={
              <Button
                variant="outline"
                size="sm"
                disabled={pending}
                className="min-h-9 w-full rounded-lg sm:w-auto"
              >
                অন্য সেশনগুলো বন্ধ করুন
              </Button>
            }
            title="অন্য সেশনগুলো বন্ধ করবেন?"
            description="এই ডিভাইসের সেশন সক্রিয় থাকবে।"
            confirmLabel="সেশন বন্ধ করুন"
            variant="action"
            onConfirm={() => {
              startTransition(() => revoke())
            }}
          />
          <FormAlert state={state} />
        </div>

        <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-primary">
              <LogOut className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-primary">
                এই ডিভাইস থেকে বের হন
              </p>
              <p className="text-xs text-muted-foreground">
                পুনরায় লগইন করতে Google অ্যাকাউন্ট ব্যবহার করুন
              </p>
            </div>
          </div>

          <ConfirmActionDialog
            trigger={
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-h-9 w-full rounded-lg text-primary sm:w-auto"
              >
                লগ আউট
              </Button>
            }
            title="লগ আউট করতে চান?"
            description="এই ডিভাইস থেকে আপনার বর্তমান সেশন শেষ হয়ে যাবে।"
            confirmLabel="হ্যাঁ, লগ আউট করুন"
            variant="action"
            onConfirm={handleLogout}
          />
        </div>

        <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
              <Trash2 className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">
                অ্যাকাউন্ট মুছে ফেলুন
              </p>
              <p className="text-xs text-muted-foreground">
                নাম, ইমেইল, পোস্ট, রিভিউ ও রক্তদাতার তথ্য মুছে যাবে
              </p>
            </div>
          </div>
          <ConfirmActionDialog
            trigger={
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={deleting}
                className="min-h-9 w-full shrink-0 rounded-lg text-destructive sm:w-auto"
              >
                {deleting ? "মোছা হচ্ছে..." : "অ্যাকাউন্ট মুছুন"}
              </Button>
            }
            title="অ্যাকাউন্ট মুছে ফেলবেন?"
            description="আপনার নাম, ইমেইল, পোস্ট, কমেন্ট, রিভিউ, সেভ করা তালিকা ও রক্তদাতার তথ্য এখনই মুছে যাবে। আপনার পোস্টে অন্যদের কমেন্টও যাবে। আর ফেরত আনা যাবে না। আপনার দেওয়া যে তথ্য আগেই প্রকাশিত হয়েছে, তা নাম ছাড়া থেকে যাবে।"
            confirmLabel="হ্যাঁ, মুছে ফেলুন"
            variant="destructive"
            onConfirm={handleDelete}
          />
        </div>
      </div>

      {message ? (
        <p role="alert" className="text-sm text-destructive">
          {message}
        </p>
      ) : null}
    </div>
  )
}
