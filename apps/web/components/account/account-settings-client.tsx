"use client"

import { startTransition, useActionState, useState } from "react"
import Link from "next/link"

import { revokeOtherSessionsAction } from "@/actions/account.action"
import { signOutWeb } from "@/lib/auth-client"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { createInitialFormState } from "@arogdisha/ui/lib/form-data"
import { Button } from "@arogdisha/ui/components/ui/button"
import { ConfirmActionDialog } from "@arogdisha/ui/components/common/confirm-action-dialog"

export function AccountSettingsClient({
  sessions,
}: {
  sessions: readonly { id: string; createdAt: string; expiresAt: string }[]
}) {
  const date = new Intl.DateTimeFormat("bn-BD", {
    dateStyle: "medium",
    timeZone: "Asia/Dhaka",
  })
  const [message, setMessage] = useState("")
  const [state, revoke, pending] = useActionState(
    revokeOtherSessionsAction,
    createInitialFormState(),
  )

  async function handleLogout() {
    if (!(await signOutWeb("/login")))
      setMessage("লগ আউট করা যায়নি। আবার চেষ্টা করুন।")
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-primary">অ্যাকাউন্ট সেটিংস</h2>
        <p className="text-base text-muted-foreground">
          অ্যাকাউন্ট, সেশন ও গোপনীয়তা নিয়ন্ত্রণ করুন।
        </p>
      </div>

      <div className="space-y-3 rounded-xl border border-border bg-card p-6">
        <h3 className="text-xl font-bold text-primary">গোপনীয়তা</h3>
        <p className="text-base text-muted-foreground">
          আপনার জমা দেওয়া তথ্য ও অ্যাকাউন্ট নিয়ন্ত্রণ করুন।
        </p>
        <Button
          variant="outline"
          size="lg"
          className="text-primary"
          render={<Link href="/privacy" />}
        >
          গোপনীয়তা নীতি
        </Button>
      </div>

      <div className="space-y-3 rounded-xl border border-border bg-card p-6">
        <h3 className="text-xl font-bold text-primary">অ্যাকাউন্ট থেকে বের হন</h3>
        <p className="text-base text-muted-foreground">
          এই ডিভাইসের সেশন শেষ করুন।
        </p>
        <ConfirmActionDialog
          trigger={
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="text-primary"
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

      <div className="space-y-3 rounded-xl border border-border bg-card p-6">
        <h3 className="text-xl font-bold text-primary">অন্য ডিভাইসের সেশন</h3>
        <ul className="space-y-2">
          {sessions.map((session) => (
            <li
              key={session.id}
              className="border-b border-border py-2 text-sm"
            >
              শুরু {date.format(new Date(session.createdAt))} · মেয়াদ শেষ{" "}
              {date.format(new Date(session.expiresAt))}
            </li>
          ))}
        </ul>
        <ConfirmActionDialog
          trigger={
            <Button variant="outline" disabled={pending}>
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
        {message ? <p role="status">{message}</p> : null}
      </div>
      <div className="space-y-3 rounded-xl border border-border bg-card p-6">
        <h3 className="text-xl font-bold text-primary">
          অ্যাকাউন্ট মুছে ফেলার অনুরোধ
        </h3>
        <p className="text-base text-muted-foreground">
          তথ্য সংরক্ষণের নীতি অনুযায়ী অনুরোধ পর্যালোচনা করা হবে।
        </p>
        <p className="text-sm text-muted-foreground">
          অ্যাকাউন্ট মুছে ফেলার অনুরোধ এখন উপলব্ধ নয়।
        </p>
      </div>
    </div>
  )
}
