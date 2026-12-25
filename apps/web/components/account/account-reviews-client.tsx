"use client"

import type { MyReviewItem } from "@arogdisha/contracts"

import { EmptyState } from "@/components/shared/empty-state"
import { AccountReviewCard } from "@/components/account/account-review-card"

export function AccountReviewsClient({
  items,
}: {
  items: readonly MyReviewItem[]
}) {
  if (!items.length) {
    return (
      <EmptyState
        title="এখনো কোনো রিভিউ লেখেননি"
        description="ডাক্তার বা ক্লিনিকের পাতা থেকে আপনার অভিজ্ঞতা লিখুন।"
      />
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
