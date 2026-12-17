"use client"

import { useState } from "react"
import Link from "next/link"

import { ADMIN_SUBMISSIONS } from "@/mocks/admin.mock"
import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { Button } from "@arogdisha/ui/components/ui/button"

export default function AdminSubmissionsPage() {
  const [decisions, setDecisions] = useState<
    Record<string, "approved" | "rejected">
  >({})

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          নতুন তথ্য ও সংশোধন
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          নাগরিকদের পাঠানো নতুন প্রতিষ্ঠান ও তথ্য সংশোধনের অনুরোধ (আগে বনাম
          প্রস্তাবিত) পর্যালোচনা করুন।
        </p>
      </div>

      <div className="space-y-4">
        {ADMIN_SUBMISSIONS.map((item) => {
          const decision = decisions[item.id]
          return (
            <article
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-semibold text-primary">
                    {item.kindLabel}
                  </span>
                  <AdminStatusBadge
                    status={decision ?? item.status}
                    label={
                      decision === "approved"
                        ? "অনুমোদিত (ডেমো)"
                        : decision === "rejected"
                          ? "প্রত্যাখ্যাত (ডেমো)"
                          : item.statusLabel
                    }
                  />
                </div>
                <h2 className="text-lg font-bold text-primary">{item.title}</h2>
                <p className="text-sm text-muted-foreground">
                  {item.changeSummary}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-primary"
                  render={<Link href={`/submissions/${item.id}`} />}
                >
                  বিস্তারিত পর্যালোচনা
                </Button>
                <Button
                  type="button"
                  variant="action"
                  size="sm"
                  onClick={() =>
                    setDecisions((prev) => ({ ...prev, [item.id]: "approved" }))
                  }
                >
                  অনুমোদন করুন
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-destructive"
                  onClick={() =>
                    setDecisions((prev) => ({ ...prev, [item.id]: "rejected" }))
                  }
                >
                  বাতিল করুন
                </Button>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}

