"use client"

import { useState } from "react"
import Link from "next/link"
import { cn } from "cn"

import type { AccountReviewItem } from "@/types/account.type"
import { Button } from "@arogdisha/ui/components/ui/button"

type AccountReviewsClientProps = {
  readonly items: readonly AccountReviewItem[]
}

const REVIEW_TABS = [
  { id: "all", label: "সব" },
  { id: "pending", label: "পর্যালোচনাধীন" },
  { id: "completed", label: "সম্পন্ন" },
] as const

export function AccountReviewsClient({ items }: AccountReviewsClientProps) {
  const [activeTab, setActiveTab] = useState<"all" | "pending" | "completed">(
    "all",
  )

  const filtered =
    activeTab === "all"
      ? items
      : items.filter((item) => item.status === activeTab)

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-primary">আমার মতামত</h2>
        <p className="text-base text-muted-foreground">
          জমা দেওয়া সেবার অভিজ্ঞতার অবস্থা দেখুন।
        </p>
      </div>

      <div role="tablist" className="flex flex-wrap items-center gap-2">
        {REVIEW_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "cursor-pointer rounded-md px-4 py-1.5 text-sm font-medium transition-colors",
              activeTab === tab.id
                ? "bg-accent text-primary"
                : "bg-muted text-muted-foreground hover:text-primary",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="space-y-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="space-y-2 rounded-xl border border-border bg-card p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-semibold text-primary">
                  {item.targetName}
                </h3>
                <span className="text-sm text-muted-foreground">
                  {item.dateLabel}
                </span>
              </div>
              <p className="text-base text-foreground">{item.comment}</p>
            </article>
          ))}
        </div>
      ) : (
        <div className="space-y-3 rounded-xl border border-border bg-card p-6">
          <h3 className="text-xl font-semibold text-primary">
            এখনো কোনো তথ্য জমা দেননি
          </h3>
          <p className="text-base text-muted-foreground">
            জমা দেওয়ার পর এই তালিকায় তার অবস্থা দেখা যাবে।
          </p>
          <Button
            variant="outline"
            size="lg"
            className="text-primary"
            render={<Link href="/doctors" />}
          >
            ডাক্তার খুঁজুন
          </Button>
        </div>
      )}

      <p className="text-sm text-muted-foreground">
        পর্যালোচনাধীন · অতিরিক্ত তথ্য প্রয়োজন · সম্পন্ন
      </p>
      <p className="text-sm font-medium text-action">
        <Link href="/account/contributions" className="hover:underline">
          রেকর্ড: জমা দেওয়া তথ্যের অবস্থা দেখুন
        </Link>
      </p>
    </div>
  )
}

