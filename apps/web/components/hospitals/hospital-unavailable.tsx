import Link from "next/link"

import { Illustration } from "@/components/shared/illustration"
import { Button } from "@arogdisha/ui/components/ui/button"

export function HospitalUnavailable() {
  return (
    <section aria-labelledby="hospital-unavailable-heading" className="py-14">
      <div className="container flex max-w-2xl flex-col items-center gap-4 text-center">
        <Illustration
          name="place-hospital"
          className="h-auto w-full max-w-md rounded-2xl"
        />
        <h1
          id="hospital-unavailable-heading"
          className="text-2xl font-bold text-primary sm:text-3xl"
        >
          হাসপাতালের তথ্য এখনো প্রকাশিত হয়নি
        </h1>
        <p className="text-base text-muted-foreground">
          যাচাই শেষ হলে এখানে দেখা যাবে। ততক্ষণ ডাক্তার ও কাছের ক্লিনিকের তালিকা
          দেখতে পারেন।
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="action" render={<Link href="/doctors" />}>
            ডাক্তার খুঁজুন
          </Button>
          <Button variant="outline" render={<Link href="/nearby" />}>
            কাছের সেবা
          </Button>
        </div>
      </div>
    </section>
  )
}
