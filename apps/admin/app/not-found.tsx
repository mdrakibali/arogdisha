import Link from "next/link"
import { Compass, Home } from "lucide-react"

import { Button } from "@arogdisha/ui/components/ui/button"

export default function AdminNotFoundPage() {
  return (
    <div className="mx-auto max-w-lg space-y-5 rounded-2xl border border-border bg-card p-8 text-center">
      <p
        aria-hidden="true"
        className="text-5xl font-extrabold tracking-tight text-primary/20"
      >
        404
      </p>
      <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-accent text-action">
        <Compass className="size-7" aria-hidden="true" />
      </div>
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold text-primary">
          অ্যাডমিন পৃষ্ঠাটি পাওয়া যায়নি
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          অনুরোধকৃত রেকর্ড বা রুটটি বর্তমানে নেই। ওভারভিউতে ফিরে যান।
        </p>
      </div>
      <Button
        variant="action"
        size="default"
        className="gap-2"
        render={<Link href="/" />}
      >
        <Home className="size-4" aria-hidden="true" />
        <span>ওভারভিউতে ফিরে যান</span>
      </Button>
    </div>
  )
}

