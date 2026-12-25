import Link from "next/link"
import { Home } from "lucide-react"

import { AdminIllustration } from "@/components/shared/admin-illustration"
import { Button } from "@arogdisha/ui/components/ui/button"

export default function AdminNotFoundPage() {
  return (
    <div className="mx-auto max-w-lg space-y-5 rounded-2xl border border-border bg-card p-8 text-center">
      <AdminIllustration name="lost" className="mx-auto h-auto w-64" />
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold text-primary">
          এই রেকর্ড বা পাতা নেই
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          রেকর্ডটি আর্কাইভ হয়ে থাকতে পারে, অথবা লিংকটি ভুল।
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
