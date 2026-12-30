"use client"

import { useEffect } from "react"
import { RotateCcw } from "lucide-react"

import { AdminIllustration } from "@/components/shared/admin-illustration"
import { Button } from "@arogdisha/ui/components/ui/button"

/** Shown when the root layout itself fails, so it carries its own document. */
export default function AdminGlobalErrorPage() {
  // The layout already carries these styles. Importing them at the top would
  // send every page a second copy of the whole stylesheet.
  useEffect(() => {
    void import("./globals.css")
  }, [])

  return (
    <html lang="bn">
      <body>
        <main className="flex min-h-screen items-center bg-muted px-4 py-10">
          <div className="mx-auto max-w-lg space-y-5 rounded-2xl border border-border bg-card p-8 text-center">
            <AdminIllustration name="error" className="mx-auto h-auto w-64" />
            <h1 className="text-2xl font-bold text-primary">
              পাতাটি এখন খুলছে না
            </h1>
            <p className="text-base text-muted-foreground">
              আবার চেষ্টা করুন। আপনার সংরক্ষিত তথ্য হারায়নি।
            </p>
            <Button
              type="button"
              variant="action"
              size="default"
              onClick={() => window.location.reload()}
              className="gap-2"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              <span>আবার চেষ্টা করুন</span>
            </Button>
          </div>
        </main>
      </body>
    </html>
  )
}
