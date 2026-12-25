"use client"

import { MessageSquareText } from "lucide-react"
import type { MyReviewItem } from "@arogdisha/contracts"

import { AccountReviewCard } from "@/components/account/account-review-card"

export function AccountReviewsClient({
  items,
}: {
  items: readonly MyReviewItem[]
}) {
  if (!items.length) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card p-8 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <MessageSquareText className="size-6" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <p className="text-base font-semibold text-primary">
            এখনো কোনো রিভিউ নেই
          </p>
          <p className="text-sm text-muted-foreground">
            ডাক্তার বা ক্লিনিক প্রোফাইল থেকে আপনার অভিজ্ঞতা শেয়ার করুন।
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3 sm:space-y-4">
      {items.map((item) => (
        <AccountReviewCard key={item.id} item={item} />
      ))}
    </div>
  )
}
