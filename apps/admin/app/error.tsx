"use client"

import Link from "next/link"
import { Home, RotateCcw } from "lucide-react"

import { AdminIllustration } from "@/components/shared/admin-illustration"
import { Button } from "@arogdisha/ui/components/ui/button"

type AdminErrorPageProps = {
  readonly reset: () => void
}

export default function AdminErrorPage({ reset }: AdminErrorPageProps) {
  return (
    <div className="mx-auto max-w-lg space-y-5 rounded-2xl border border-border bg-card p-8 text-center">
      <AdminIllustration name="error" className="mx-auto h-auto w-64" />
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold text-primary">পাতাটি এখন খুলছে না</h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          API চালু আছে কি না দেখে আবার চেষ্টা করুন। আপনার সংরক্ষিত তথ্য হারায়নি।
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
