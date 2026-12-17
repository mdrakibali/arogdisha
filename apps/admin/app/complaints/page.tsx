import Link from "next/link"

import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { Button } from "@arogdisha/ui/components/ui/button"

export default function AdminComplaintsPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          অভিযোগ ও রিপোর্ট
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          নাগরিকদের দাখিল করা অভিযোগ ব্যক্তিগত মডারেশন কিউতে পর্যালোচনা করা হয়;
          রিপোর্টারের পরিচয় পাবলিক সাইটে প্রকাশ করা হয় না।
        </p>
      </div>

      <article className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-6 sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <AdminStatusBadge status="private" label="ব্যক্তিগত" />
          <h2 className="text-lg font-bold text-primary">
            DEMO-R03 · ব্লাড ব্যাংক সার্ভিস চার্জ সংক্রান্ত অভিযোগ
          </h2>
          <p className="text-sm text-muted-foreground">
            ঠাকুরগাঁও ব্লাড ব্যাংক এন্ড ট্রান্সফিউশন সেন্টার · পাবলিক রেটিংয়ে
            যুক্ত নয়
          </p>
        </div>

        <Button
          variant="outline"
          size="default"
          className="text-primary"
          render={<Link href="/reviews/DEMO-R03" />}
        >
          বিস্তারিত দেখুন
        </Button>
      </article>
    </div>
  )
}

