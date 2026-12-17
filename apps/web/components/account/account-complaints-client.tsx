"use client"

import { useState } from "react"
import Link from "next/link"
import { cn } from "cn"

import type { AccountComplaintItem } from "@/types/account.type"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"

type AccountComplaintsClientProps = {
  readonly items: readonly AccountComplaintItem[]
}

const COMPLAINT_TABS = [
  { id: "all", label: "সব" },
  { id: "pending", label: "পর্যালোচনাধীন" },
  { id: "completed", label: "সম্পন্ন" },
] as const

export function AccountComplaintsClient({
  items,
}: AccountComplaintsClientProps) {
  const [activeTab, setActiveTab] = useState<"all" | "pending" | "completed">(
    "all",
  )
  const [withdrawnIds, setWithdrawnIds] = useState<string[]>([])

  const visibleItems = items.filter((item) => {
    if (withdrawnIds.includes(item.id)) return false
    if (activeTab === "all") return true
    return item.status === activeTab
  })

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-primary">আমার অভিযোগ</h2>
        <p className="text-base text-muted-foreground">
          নিজের ব্যক্তিগত জমা দেওয়া তথ্যের পর্যালোচনার অবস্থা।
        </p>
      </div>

      <div role="tablist" className="flex flex-wrap items-center gap-2">
        {COMPLAINT_TABS.map((tab) => (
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

      {visibleItems.length > 0 ? (
        <div className="space-y-4">
          {visibleItems.map((item) => (
            <article
              key={item.id}
              className="space-y-3 rounded-xl border border-border bg-card p-6"
            >
              <Badge className="bg-status-pending-bg text-status-pending">
                {item.statusLabel}
              </Badge>

              <h3 className="text-xl font-bold text-primary">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.note}</p>

              <p className="text-sm font-medium text-foreground">
                ১. জমা হয়েছে → ২. পর্যালোচনাধীন → ৩. সিদ্ধান্ত
              </p>

              <p className="text-sm text-muted-foreground">
                {item.visibilityNote}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  variant="outline"
                  size="default"
                  className="text-primary"
                  render={<Link href="/complaints" />}
                >
                  সম্পাদনা করুন
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="default"
                  className="text-primary"
                  onClick={() => setWithdrawnIds((prev) => [...prev, item.id])}
                >
                  প্রত্যাহার করুন
                </Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="space-y-3 rounded-xl border border-border bg-card p-6">
          <h3 className="text-xl font-semibold text-primary">
            কোনো সক্রিয় অভিযোগ নেই
          </h3>
          <p className="text-base text-muted-foreground">
            নতুন অভিযোগ জমা দিলে তার অবস্থা এখানে দেখা যাবে।
          </p>
          <Button
            variant="outline"
            size="lg"
            className="text-primary"
            render={<Link href="/complaints" />}
          >
            অভিযোগ পেজে যান
          </Button>
        </div>
      )}

      <p className="text-sm text-muted-foreground">
        পর্যালোচনাধীন · অতিরিক্ত তথ্য প্রয়োজন · সম্পন্ন
      </p>
    </div>
  )
}

