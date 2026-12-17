"use client"

import { useActionState, useState } from "react"

import { updateProfileAction } from "@/actions/account.action"
import { useDemoAuth } from "@/hooks/use-demo-auth"
import { signInDemoUser } from "@/lib/demo-auth"
import { DEMO_ACCOUNT_USER } from "@/mocks/account.mock"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { createInitialFormState } from "@arogdisha/ui/lib/form-data"
import { Button } from "@arogdisha/ui/components/ui/button"
import type { FormActionState } from "@arogdisha/ui/types/form.type"

export function AccountProfileClient() {
  const [editing, setEditing] = useState(false)
  const demoUser = useDemoAuth()
  const [state, formAction, pending] = useActionState(
    async (
      prevState: FormActionState<Record<string, string>>,
      formData: FormData,
    ) => {
      const res = await updateProfileAction(prevState, formData)
      if (res.success && res.inputs?.displayName) {
        signInDemoUser({
          name: res.inputs.displayName,
          email: demoUser?.email ?? DEMO_ACCOUNT_USER.email,
        })
      }
      return res
    },
    createInitialFormState(),
  )
  const currentName =
    state.inputs?.displayName || demoUser?.name || DEMO_ACCOUNT_USER.name
  const currentEmail = demoUser?.email ?? DEMO_ACCOUNT_USER.email

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-primary">আমার প্রোফাইল</h2>
        <p className="text-base text-muted-foreground">
          Google অ্যাকাউন্টের তথ্য ও আপনার কার্যক্রম।
        </p>
      </div>

      <div className="space-y-4 rounded-xl border border-border bg-card p-6">
        <div className="space-y-1">
          <h3 className="text-xl font-bold text-primary">Google অ্যাকাউন্ট</h3>
          <p className="text-sm text-muted-foreground sm:text-base">
            অ্যাকাউন্টের নাম ও ইমেইল Google থেকে পাওয়া যায়।
          </p>
        </div>

        {editing ? (
          <form noValidate action={formAction} className="space-y-4">
            <FormInput
              id="account-display-name"
              name="displayName"
              label="নাম"
              defaultValue={currentName}
              error={state.errors?.displayName}
              required
            />

            <FormInput
              id="account-email"
              name="email"
              label="ইমেইল"
              value={currentEmail}
              readOnly
              disabled
            />

            <FormAlert state={state} />

            <div className="flex flex-wrap items-center gap-3">
              <SubmitButton
                pending={pending}
                label="সংরক্ষণ করুন"
                pendingLabel="সংরক্ষণ হচ্ছে..."
                size="lg"
              />
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => setEditing(false)}
              >
                বাতিল
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <p className="text-sm font-medium text-muted-foreground">নাম</p>
              <div className="rounded-lg border border-border bg-muted/40 px-3 py-2.5 text-base text-foreground">
                {currentName}
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-sm font-medium text-muted-foreground">ইমেইল</p>
              <div className="rounded-lg border border-border bg-muted/40 px-3 py-2.5 text-base text-foreground">
                {currentEmail}
              </div>
            </div>

            <p className="text-sm text-muted-foreground">
              এটি কোনো রোগীর মেডিকেল প্রোফাইল নয়।
            </p>
          </div>
        )}
      </div>

      {!editing ? (
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => setEditing(true)}
          className="text-primary"
        >
          প্রোফাইল সম্পাদনা করুন
        </Button>
      ) : null}
    </div>
  )
}
