"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { adminAuthClient } from "@/lib/auth-client"
import { getSafeRedirectPath } from "@arogdisha/api-client"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { Button } from "@arogdisha/ui/components/ui/button"

export function AdminLoginCard() {
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleGoogleSignIn() {
    setIsLoading(true)
    setErrorMessage(null)
    try {
      const params = new URLSearchParams(window.location.search)
      const nextPath = getSafeRedirectPath(params.get("next"), "/")
      const callbackURL = `${window.location.origin}${nextPath}`

      const result = await adminAuthClient.signIn.social({
        provider: "google",
        callbackURL,
      })

      if (result?.error) {
        setErrorMessage(
          "Google লগইন শুরু করা যায়নি। অনুগ্রহ করে পরে আবার চেষ্টা করুন।",
        )
      }
    } catch {
      setErrorMessage("সার্ভারের সাথে সংযোগ করা যায়নি।")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-primary">
          অ্যাডমিন পোর্টালে প্রবেশ
        </h1>
        <p className="text-sm text-muted-foreground">
          শুধুমাত্র অনুমোদিত যাচাইকারী, মডারেটর ও অ্যাডমিন অ্যাকাউন্টের জন্য।
        </p>
      </div>

      {errorMessage ? (
        <FormAlert variant="error" message={errorMessage} />
      ) : null}

      <Button
        type="button"
        variant="action"
        size="lg"
        disabled={isLoading}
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
