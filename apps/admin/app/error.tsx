"use client"

import { useEffect } from "react"
import Link from "next/link"
import { AlertTriangle, Home, RotateCcw } from "lucide-react"

import { Button } from "@arogdisha/ui/components/ui/button"

type AdminErrorPageProps = {
  readonly error: Error & { digest?: string }
  readonly reset: () => void
}

export default function AdminErrorPage({ error, reset }: AdminErrorPageProps) {
  useEffect(() => {
    console.error("Arogdisha admin error:", error)
  }, [error])

  return (
    <div className="mx-auto max-w-lg space-y-5 rounded-2xl border border-border bg-card p-8 text-center">
      <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertTriangle className="size-7" aria-hidden="true" />
      </div>
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold text-primary">
          অ্যাডমিন পৃষ্ঠা লোড করতে সমস্যা হয়েছে
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          অনুগ্রহ করে আবার চেষ্টা করুন অথবা ওভারভিউতে ফিরে যান।
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button
          type="button"
          variant="action"
          size="default"
          onClick={() => reset()}
          className="gap-2"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          <span>আবার চেষ্টা করুন</span>
        </Button>
        <Button
          variant="outline"
          size="default"
          className="gap-2 text-primary"
          render={<Link href="/" />}
        >
          <Home className="size-4" aria-hidden="true" />
          <span>ওভারভিউ</span>
        </Button>
      </div>
    </div>
  )
}

