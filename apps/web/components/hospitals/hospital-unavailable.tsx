import Link from "next/link"

import { Button } from "@arogdisha/ui/components/ui/button"

export function HospitalUnavailable() {
  return (
    <section aria-labelledby="hospital-unavailable-heading" className="py-14">
      <div className="container">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 rounded-xl border border-border bg-muted p-8 text-center">
          <h1
            id="hospital-unavailable-heading"
            className="text-2xl font-bold text-primary"
          >
            হাসপাতালের তথ্য এখনো প্রকাশিত হয়নি
          </h1>
          <p className="text-base text-muted-foreground">
            যাচাইকৃত তথ্য প্রকাশিত হলে এখানে দেখা যাবে। ততক্ষণ ডাক্তার ও অন্যান্য
            প্রতিষ্ঠানের তালিকা দেখতে পারেন।
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="action" render={<Link href="/doctors" />}>
              ডাক্তার খুঁজুন
            </Button>
            <Button variant="outline" render={<Link href="/" />}>
              হোমে ফিরুন
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
