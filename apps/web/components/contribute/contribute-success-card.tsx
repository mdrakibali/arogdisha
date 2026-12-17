import Link from "next/link"

import { Button } from "@arogdisha/ui/components/ui/button"

type ContributeSuccessCardProps = {
  readonly entityName: string
  readonly onSubmitAnother: () => void
}

export function ContributeSuccessCard({
  entityName,
  onSubmitAnother,
}: ContributeSuccessCardProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-action/30 bg-accent p-5 text-primary">
        <h2 className="text-xl font-bold">
          ধন্যবাদ! {entityName}-এর তথ্য পর্যালোচনার জন্য জমা হয়েছে।
        </h2>
        <p className="mt-1.5 text-base text-muted-foreground">
          ডুপ্লিকেট ও উৎস যাচাই এবং অনুমোদনের পর তথ্যটি আরোগদিশায় প্রকাশিত
          হবে।
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="action" onClick={onSubmitAnother}>
          আরেকটি তথ্য জমা দিন
        </Button>
        <Button
          type="button"
          variant="outline"
          render={<Link href="/contribute" />}
        >
          নতুন তথ্য দিন পাতায় ফিরে যান
        </Button>
      </div>
    </div>
  )
}

