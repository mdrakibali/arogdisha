"use client"

import { useState } from "react"
import { z } from "zod"

import { useDemoAuth } from "@/hooks/use-demo-auth"
import { signInDemoUser } from "@/lib/demo-auth"
import { DEMO_ACCOUNT_USER } from "@/mocks/account.mock"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { useActionForm } from "@arogdisha/ui/hooks/use-action-form"
import {
  createFormActionSuccess,
  createValidationErrorState,
  extractFormStrings,
} from "@arogdisha/ui/lib/form-data"
import { Button } from "@arogdisha/ui/components/ui/button"
import type { FormActionState } from "@arogdisha/ui/types/form.type"

const profileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, { message: "অনুগ্রহ করে অন্তত ২ অক্ষরের নাম লিখুন।" }),
})

async function updateProfileAction(
  _prevState: FormActionState<Record<string, string>>,
  formData: FormData,
): Promise<FormActionState<Record<string, string>>> {
  const rawInputs = extractFormStrings(formData)
  const parsed = profileSchema.safeParse(rawInputs)

  if (!parsed.success) {
    return createValidationErrorState<Record<string, string>>({
      fieldErrors: parsed.error.flatten().fieldErrors,
      inputs: rawInputs,
    })
  }

  return createFormActionSuccess({
    message: "প্রোফাইলের নাম আপডেট হয়েছে (ডেমো)।",
    inputs: rawInputs,
  })
}

export function AccountProfileClient() {
  const [editing, setEditing] = useState(false)
  const demoUser = useDemoAuth()
  const { state, submitWithTransition, pending } = useActionForm(
    async (prevState, formData) => {
      const res = await updateProfileAction(prevState, formData)
      if (res.success && res.inputs?.displayName) {
        signInDemoUser({
          name: res.inputs.displayName,
          email: demoUser?.email ?? DEMO_ACCOUNT_USER.email,
        })
      }
      return res
    },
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
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              submitWithTransition(new FormData(event.currentTarget))
            }}
            className="space-y-4"
          >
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

