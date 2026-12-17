"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { cn } from "cn"

import type {
  AccountContributionItem,
  ContributionStatus,
} from "@/types/account.type"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"

type AccountContributionsClientProps = {
  readonly items: readonly AccountContributionItem[]
}

const FILTER_TABS: readonly {
  readonly id: "all" | ContributionStatus
  readonly label: string
}[] = [
  { id: "all", label: "সব অনুরোধ" },
  { id: "needs-revision", label: "সংশোধন প্রয়োজন" },
  { id: "pending", label: "পর্যালোচনাধীন" },
  { id: "approved", label: "অনুমোদিত" },
] as const

const BADGE_CLASS: Record<ContributionStatus, string> = {
  "needs-revision": "bg-status-pending-bg text-status-pending",
  pending: "bg-status-pending-bg text-status-pending",
  approved: "bg-status-verified-bg text-status-verified",
}

export function AccountContributionsClient({
  items,
}: AccountContributionsClientProps) {
  const [activeTab, setActiveTab] = useState<"all" | ContributionStatus>("all")

  const filteredItems = useMemo(() => {
    if (activeTab === "all") return items
    return items.filter((item) => item.status === activeTab)
  }, [activeTab, items])

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-primary">আমার যোগ করা তথ্য</h2>
        <p className="text-base text-muted-foreground">
          নিজের জমা দেওয়া অনুরোধ ও পর্যালোচনার অবস্থা দেখুন।
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="action" size="lg" render={<Link href="/contribute" />}>
          + নতুন তথ্য যোগ করুন
        </Button>

        <div role="tablist" className="flex flex-wrap items-center gap-2">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                activeTab === tab.id
                  ? "bg-accent text-primary"
                  : "bg-muted text-muted-foreground hover:text-primary",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        ডেমো অনুরোধ — বাস্তব তথ্য নয়।
      </p>

      {filteredItems.length > 0 ? (
        <div className="space-y-4">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="space-y-3 rounded-xl border border-border bg-card p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <h3 className="text-xl font-semibold text-primary">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted-foreground sm:text-base">
                    {item.subtitle}
                  </p>
                </div>

                <Badge className={BADGE_CLASS[item.status]}>
                  {item.statusLabel}
                </Badge>
              </div>

              {item.previousValue && item.proposedValue ? (
                <div className="space-y-1.5 rounded-lg border border-border bg-muted/50 p-3.5 text-sm">
                  {item.fieldLabel ? (
                    <p className="text-xs font-semibold text-action">
                      সংশোধনের অংশ: {item.fieldLabel}
                    </p>
                  ) : null}
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-muted-foreground">আগের তথ্য</p>
                      <p className="font-medium text-muted-foreground line-through">
                        {item.previousValue}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        আপনার প্রস্তাবিত তথ্য
                      </p>
                      <p className="font-semibold text-primary">
                        {item.proposedValue}
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}

              {item.note ? (
                <p className="text-sm text-muted-foreground">{item.note}</p>
              ) : null}

              {item.editHref ? (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button
                    variant="outline"
                    size="default"
                    className="text-primary"
                    render={<Link href={item.editHref} />}
                  >
                    সম্পাদনা করুন
                  </Button>
                </div>
              ) : null}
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
            render={<Link href="/contribute" />}
          >
            নতুন তথ্য যোগ করুন
          </Button>
        </div>
      )}
    </div>
  )
}
