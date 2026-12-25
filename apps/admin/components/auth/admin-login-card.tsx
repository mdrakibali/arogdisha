"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import {
  adminSessionOrigins,
  localAdminRedirect,
} from "@/lib/api-configuration"
import { adminAuthClient } from "@/lib/auth-client"
import { getSafeRedirectPath } from "@arogdisha/api-client"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { Button } from "@arogdisha/ui/components/ui/button"

export function AdminLoginCard({
  available,
  failed,
}: {
  available: boolean
  failed?: boolean
}) {
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(
    failed ? "Google লগইন সম্পন্ন হয়নি। আবার চেষ্টা করুন।" : null,
  )

  useEffect(() => {
    const canonical = localAdminRedirect(new URL(window.location.href))
    if (canonical) window.location.replace(canonical.href)
  }, [])

  async function handleGoogleSignIn() {
    setIsLoading(true)
    setErrorMessage(null)
    try {
      const current = new URL(window.location.href)
      const canonical = localAdminRedirect(current)
      if (canonical) {
        window.location.replace(canonical.href)
        return
      }
      if (current.origin !== adminSessionOrigins()?.admin) {
        throw new Error("Unexpected Admin origin")
      }
      const params = current.searchParams
      const nextPath = getSafeRedirectPath(params.get("next"), "/")
      const callbackURL = new URL(nextPath, window.location.origin)
      if (callbackURL.origin !== window.location.origin)
        throw new Error("Unexpected login redirect")
      const result = await adminAuthClient.signIn.social({
        provider: "google",
        callbackURL: callbackURL.href,
        errorCallbackURL: `${window.location.origin}/login?oauthError=1`,
      })
      if (!result?.error) return
    } catch {
      // Keep the current login card visible if OAuth does not start.
    }
    setErrorMessage("Google লগইন শুরু করা যায়নি। অনুগ্রহ করে পরে আবার চেষ্টা করুন।")
    setIsLoading(false)
  }

  return (
    <div className="mx-auto max-w-md space-y-5 rounded-xl border border-border bg-card p-5 sm:space-y-6 sm:p-8">
      <div className="space-y-1.5">
        <h1 className="text-xl font-bold text-primary sm:text-2xl">
          অ্যাডমিন পোর্টালে প্রবেশ
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          শুধুমাত্র অনুমোদিত যাচাইকারী, মডারেটর ও অ্যাডমিন অ্যাকাউন্টের জন্য।
        </p>
      </div>

      {!available ? (
        <FormAlert
          variant="error"
          message="এই পরিবেশে অ্যাডমিন লগইন উপলব্ধ নয়।"
        />
      ) : null}

      {errorMessage ? (
        <FormAlert variant="error" message={errorMessage} />
      ) : null}

      <Button
        type="button"
        variant="action"
        size="lg"
        disabled={isLoading || !available}
        onClick={handleGoogleSignIn}
        className="w-full"
      >
        {isLoading ? "প্রবেশ করা হচ্ছে..." : "Google দিয়ে অ্যাডমিন লগইন"}
      </Button>

      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-action hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        <span>অ্যাডমিন ড্যাশবোর্ডে ফিরুন</span>
      </Link>
    </div>
  )
}
