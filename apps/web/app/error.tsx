"use client"

import { useRouter } from "next/navigation"
import Link from "next/link"
import { Home, PhoneCall, RotateCcw } from "lucide-react"

import { LinkButton } from "@/components/shared/link-button"
import { Illustration } from "@/components/shared/illustration"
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
          <Illustration
            name="spot-error"
            priority
            className="mx-auto h-auto w-72"
          />

          <div className="space-y-2">
            <p className="text-sm font-semibold text-destructive">
              সাময়িক ত্রুটি
            </p>
            <h1 className="text-2xl font-bold leading-tight text-primary sm:text-3xl">
              {rateLimited ? "একটু বেশি দ্রুত হয়ে গেছে" : "পাতাটি এখন খুলছে না"}
            </h1>
            <p className="text-base text-muted-foreground sm:text-lg">
              {rateLimited
                ? "কিছুক্ষণ অপেক্ষা করে আবার চেষ্টা করুন।"
                : "ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন। জরুরি হলে অপেক্ষা না করে ৯৯৯ নম্বরে কল করুন।"}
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
            <LinkButton
              href="tel:999"
              variant="outline"
              size="lg"
              className="gap-2 text-base font-semibold text-destructive"
            >
              <PhoneCall className="size-4" aria-hidden="true" />
              <span>৯৯৯</span>
            </LinkButton>
          </div>
        </div>
      </div>
    </main>
  )
}
