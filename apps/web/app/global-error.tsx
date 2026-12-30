"use client"

import { useEffect } from "react"
import { PhoneCall, RotateCcw } from "lucide-react"

import { LinkButton } from "@/components/shared/link-button"
import { Illustration } from "@/components/shared/illustration"
import { Button } from "@arogdisha/ui/components/ui/button"

/** Shown when the root layout itself fails, so it carries its own document. */
export default function GlobalErrorPage() {
  // The layout already carries these styles. Importing them at the top would
  // send every page a second copy of the whole stylesheet.
  useEffect(() => {
    void import("./globals.css")
  }, [])

  return (
    <html lang="bn">
      <body>
        <main className="flex min-h-screen items-center bg-muted px-4 py-10">
          <div className="mx-auto max-w-xl space-y-5 rounded-2xl border border-border bg-card p-8 text-center">
            <Illustration
              name="spot-error"
              priority
              className="mx-auto h-auto w-64"
            />
            <h1 className="text-2xl font-bold text-primary">
              পেজটি এখন খুলছে না
            </h1>
            <p className="text-base text-muted-foreground">
              আবার চেষ্টা করুন। জরুরি হলে অপেক্ষা না করে ৯৯৯ নম্বরে কল করুন।
            </p>
            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              <Button
                type="button"
                variant="action"
                size="lg"
                onClick={() => window.location.reload()}
                className="gap-2 text-base font-semibold"
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                <span>আবার চেষ্টা করুন</span>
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
        </main>
      </body>
    </html>
  )
}
