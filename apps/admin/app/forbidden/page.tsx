import Link from "next/link"

import { Button } from "@arogdisha/ui/components/ui/button"

export default function AdminForbiddenPage() {
  return (
    <div className="mx-auto max-w-lg space-y-4 rounded-2xl border border-border bg-card p-8 text-center">
      <h1 className="text-2xl font-bold text-destructive">
        প্রবেশের অনুমতি নেই (৪০৩)
      </h1>
      <p className="text-sm text-muted-foreground">
        এই অ্যাডমিন বা মডারেশন সেকশনে প্রবেশের জন্য আপনার অ্যাকাউন্টে প্রয়োজনীয় অনুমতি
        নেই।
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <Button variant="outline" render={<Link href="/login" />}>
          অন্য অ্যাকাউন্টে প্রবেশ করুন
        </Button>
      </div>
    </div>
  )
}
