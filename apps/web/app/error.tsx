"use client"

import { useRouter } from "next/navigation"
import Link from "next/link"
import { AlertTriangle, Home, RotateCcw } from "lucide-react"

import { Button } from "@arogdisha/ui/components/ui/button"

type GlobalRouteErrorProps = {
  readonly error: Error & { digest?: string }
  readonly reset: () => void
}

export default function ErrorPage({ error, reset }: GlobalRouteErrorProps) {
  const router = useRouter()
  const rateLimited = error.digest === "WEB_API_RATE_LIMIT"

  return (
    <main className="flex min-h-screen items-center bg-muted py-16">
      <div className="container">
        <div className="mx-auto max-w-xl space-y-6 rounded-2xl border border-border bg-card p-8 text-center sm:p-10">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertTriangle className="size-8" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-destructive">
              সাময়িক ত্রুটি
            </p>
            <h1 className="text-2xl font-bold leading-tight text-primary sm:text-3xl">
              {rateLimited
                ? "অনুরোধের সীমা অতিক্রম হয়েছে"
                : "পৃষ্ঠাটি লোড করতে সমস্যা হয়েছে"}
            </h1>
            <p className="text-base text-muted-foreground sm:text-lg">
              {rateLimited
                ? "কিছুক্ষণ অপেক্ষা করে আবার চেষ্টা করুন।"
                : "অনুগ্রহ করে আবার চেষ্টা করুন অথবা হোম পেজে ফিরে যান। জরুরি প্রয়োজনে ৯৯৯ বা ১৬২৬৩ নম্বরে যোগাযোগ করুন।"}
            </p>
          </div>

          <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
            <Button
              type="button"
              variant="action"
              size="lg"
              onClick={() => {
                router.refresh()
                reset()
              }}
              className="gap-2 text-base font-semibold"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              <span>আবার চেষ্টা করুন</span>
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="gap-2 text-base font-semibold text-primary"
              render={<Link href="/" />}
            >
              <Home className="size-4" aria-hidden="true" />
              <span>হোমে ফিরে যান</span>
            </Button>
          </div>
        </div>
      </div>
    </main>
  )
}
