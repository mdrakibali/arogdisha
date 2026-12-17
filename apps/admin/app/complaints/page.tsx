"use client"

import { useState } from "react"

import { ADMIN_COMPLAINTS_LIST } from "@/mocks/admin.mock"
import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { Button } from "@arogdisha/ui/components/ui/button"

type InternalComplaintStatus = "under-review" | "resolved" | "dismissed"

const STATUS_DISPLAY: Record<
  InternalComplaintStatus,
  { badgeStatus: "pending" | "verified" | "private"; label: string }
> = {
  "under-review": { badgeStatus: "pending", label: "পর্যালোচনাধীন (ব্যক্তিগত)" },
  resolved: { badgeStatus: "verified", label: "সমাধানকৃত (অভ্যন্তরীণ)" },
  dismissed: { badgeStatus: "private", label: "নথিবদ্ধ (অভ্যন্তরীণ)" },
}

export default function AdminComplaintsPage() {
  const [decisions, setDecisions] = useState<
    Record<string, InternalComplaintStatus>
  >({})

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          অভিযোগ ও রিপোর্ট
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          নাগরিকদের দাখিল করা অভিযোগ কেবল ব্যক্তিগত মডারেশন কিউতে পর্যালোচনা করা
          হয়; কোনো অভিযোগ বা অভিযোগকারীর পরিচয় কখনোই পাবলিক সাইটে প্রকাশ করা হয় না
          এবং এটি রেটিংয়ে যুক্ত হয় না।
        </p>
      </div>

      <div className="space-y-4">
        {ADMIN_COMPLAINTS_LIST.map((item) => {
          const decision = decisions[item.id]
          const resolved = decision ? STATUS_DISPLAY[decision] : null
          return (
            <article
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-6 sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-semibold text-primary">
                    {item.facilityType}
                  </span>
                  <AdminStatusBadge
                    status={resolved ? resolved.badgeStatus : item.status}
                    label={resolved ? resolved.label : item.statusLabel}
                  />
                  <span className="text-xs text-muted-foreground">
                    {item.dateLabel}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-primary">{item.title}</h2>
                <p className="text-sm font-medium text-action">
                  {item.facilityName}
                </p>
                <p className="text-sm text-muted-foreground">{item.summary}</p>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                <Button
                  type="button"
                  variant="action"
                  size="sm"
                  onClick={() =>
                    setDecisions((prev) => ({
                      ...prev,
                      [item.id]: "resolved",
                    }))
                  }
                >
                  সমাধানকৃত চিহ্নিত করুন
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-primary"
                  onClick={() =>
                    setDecisions((prev) => ({
                      ...prev,
                      [item.id]: "under-review",
                    }))
                  }
                >
                  পর্যালোচনাধীন রাখুন
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-muted-foreground"
                  onClick={() =>
                    setDecisions((prev) => ({
                      ...prev,
                      [item.id]: "dismissed",
                    }))
                  }
                >
                  নথিবদ্ধ করুন
                </Button>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
