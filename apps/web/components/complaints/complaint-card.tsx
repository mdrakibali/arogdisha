"use client"

import Link from "next/link"

import type { PublicComplaintItem } from "@/types/complaint.type"

type ComplaintCardProps = {
  readonly item: PublicComplaintItem
  readonly onReport: (id: string) => void
  readonly reported: boolean
}

export function ComplaintCard({
  item,
  onReport,
  reported,
}: ComplaintCardProps) {
  return (
    <article className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-xl font-semibold text-primary sm:text-2xl">
          {item.topicLabel}
        </h3>
        <span className="text-sm text-muted-foreground sm:text-base">
          {item.dateLabel}
        </span>
      </div>

      <p className="text-sm font-medium text-muted-foreground sm:text-base">
        {item.facilityLabel}
      </p>

      <p className="text-base leading-relaxed text-foreground sm:text-lg">
        {item.summary}
      </p>

      <div className="flex flex-wrap items-center justify-end gap-5 border-t border-border pt-3 text-sm font-medium sm:text-base">
        <button
          type="button"
          onClick={() => onReport(item.id)}
          disabled={reported}
          className="cursor-pointer rounded-sm text-action underline-offset-4 hover:underline disabled:cursor-default disabled:text-muted-foreground disabled:no-underline"
        >
          {reported ? "রিপোর্ট করা হয়েছে" : "রিপোর্ট করুন"}
        </button>
        <Link
          href={`/complaints/${item.id}`}
          className="rounded-sm text-action underline-offset-4 hover:underline"
        >
          বিস্তারিত পড়ুন
        </Link>
      </div>
    </article>
  )
}

