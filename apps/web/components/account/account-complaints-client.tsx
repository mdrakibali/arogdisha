"use client"

import { useState } from "react"
import Link from "next/link"
import { CheckCircle2, Clock } from "lucide-react"

import { ConfirmActionDialog } from "@/components/shared/confirm-action-dialog"
import type { AccountComplaintItem } from "@/types/account.type"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@arogdisha/ui/components/ui/tabs"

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
          নিজের ব্যক্তিগত জমা দেওয়া তথ্যের পর্যালোচনার অবস্থা।
        </p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (value === "all" || value === "pending" || value === "completed") {
            setActiveTab(value)
          }
        }}
      >
        <TabsList aria-label="অভিযোগের অবস্থা ফিল্টার" className="min-h-11">
          {COMPLAINT_TABS.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id} className="min-h-9 px-4">
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {visibleItems.length > 0 ? (
        <div className="space-y-4">
          {visibleItems.map((item) => {
            const isCompleted = item.status === "completed"
            return (
              <article
                key={item.id}
                className="space-y-3 rounded-xl border border-border bg-card p-6"
              >
                <Badge
                  className={
                    isCompleted
                      ? "gap-1.5 bg-status-verified-bg text-status-verified"
                      : "gap-1.5 bg-status-pending-bg text-status-pending"
                  }
                >
                  {isCompleted ? (
                    <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  ) : (
                    <Clock className="size-3.5" aria-hidden="true" />
                  )}
                  <span>{item.statusLabel}</span>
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
                    render={<Link href={`/complaints?edit=${item.id}`} />}
                  >
                    সম্পাদনা করুন
                  </Button>
                  <ConfirmActionDialog
                    trigger={
                      <Button
                        type="button"
                        variant="outline"
                        size="default"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        প্রত্যাহার করুন
                      </Button>
                    }
                    title="অভিযোগ প্রত্যাহার করবেন?"
                    description={`"${item.title}" প্রত্যাহার করলে এটি আপনার তালিকা থেকে সরে যাবে।`}
                    confirmLabel="হ্যাঁ, প্রত্যাহার করুন"
                    variant="destructive"
                    onConfirm={() =>
                      setWithdrawnIds((prev) => [...prev, item.id])
                    }
                  />
                </div>
              </article>
            )
          })}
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
            variant="action"
            size="lg"
            render={<Link href="/complaints" />}
          >
            গোপনীয় অভিযোগ জমা দিন
          </Button>
        </div>
      )}
    </div>
  )
}
