"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { useAccountName } from "@/components/shared/account-provider"
import { useSignOut } from "@/hooks/use-sign-out"
import { authClient } from "@/lib/auth-client"
import { getSafeRedirectPath } from "@arogdisha/api-client"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { Button } from "@arogdisha/ui/components/ui/button"
import { ConfirmActionDialog } from "@arogdisha/ui/components/common/confirm-action-dialog"

export function LoginCardClient({
  name,
  unavailable,
}: {
  name?: string
  unavailable: boolean
}) {
  const signOut = useSignOut()
  const router = useRouter()
  // Right after a sign-out the menu above still shows the old account.
  const staleMenu = useAccountName() !== null && !name
  useEffect(() => {
    if (staleMenu) router.refresh()
  }, [staleMenu, router])
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleGoogleLogin() {
    setIsLoading(true)
    setErrorMessage(null)
    try {
      const params = new URLSearchParams(window.location.search)
      const nextPath = getSafeRedirectPath(params.get("next"), "/account")
      const callbackURL = new URL(nextPath, window.location.origin)
      if (callbackURL.origin !== window.location.origin) {
        throw new Error("Unexpected login redirect")
      }
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: callbackURL.href,
        errorCallbackURL: `${window.location.origin}/login?oauthError=1`,
      })
      if (!result?.error) return
    } catch {
      // The browser stays on the login route when OAuth initiation fails.
    }
    setErrorMessage("Google দিয়ে লগইন করা যায়নি। অনুগ্রহ করে পরে আবার চেষ্টা করুন।")
    setIsLoading(false)
  }

  async function handleLogout() {
    if (!(await signOut())) setErrorMessage("লগ আউট করা যায়নি। আবার চেষ্টা করুন।")
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5 sm:p-8 lg:col-span-5">
      <Link
        href="/"
        className="inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-action hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        <span>হোমে ফিরুন</span>
      </Link>

      <div className="mt-3 space-y-1.5 sm:mt-4 sm:space-y-2">
        <h1
          id="login-heading"
          className="text-xl font-bold text-primary sm:text-3xl"
        >
          আরোগদিশায় লগইন করুন
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          রিভিউ ও তথ্য সংশোধন জমা দিতে Google অ্যাকাউন্ট ব্যবহার করুন।
        </p>
      </div>

      <div className="mt-6 space-y-4">
        {unavailable ? (
          <FormAlert variant="error" message="এই সাইটে এখন লগইন চালু নেই।" />
        ) : null}
        {errorMessage ? (
          <FormAlert variant="error" message={errorMessage} />
        ) : null}

        {name ? (
          <div className="space-y-3 rounded-xl border border-action/30 bg-accent/60 p-4">
            <p className="text-sm font-semibold text-primary">
              আপনি {name} হিসেবে লগইন করেছেন।
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="action"
                size="default"
                render={<Link href="/account" />}
              >
                আমার অ্যাকাউন্টে যান
              </Button>
              <ConfirmActionDialog
                trigger={
                  <Button type="button" variant="outline" size="default">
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
          </div>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={isLoading || unavailable}
            onClick={handleGoogleLogin}
            className="w-full text-base font-semibold text-primary"
          >
            {isLoading ? "লগইন করা হচ্ছে..." : "Google দিয়ে লগইন করুন"}
          </Button>
        )}

        <p className="text-sm text-muted-foreground">
          সাধারণ তথ্য দেখতে লগইনের প্রয়োজন নেই।
        </p>

        <p className="border-t border-border pt-4 text-sm text-muted-foreground">
          লগইন করলে আপনি{" "}
          <Link
            href="/terms"
            className="font-medium text-action underline-offset-4 hover:underline"
          >
            ব্যবহারের শর্ত
          </Link>{" "}
          ও{" "}
          <Link
            href="/privacy"
            className="font-medium text-action underline-offset-4 hover:underline"
          >
            প্রাইভেসি পলিসি
          </Link>{" "}
          মেনে নিচ্ছেন।
        </p>
      </div>
    </div>
  )
}
