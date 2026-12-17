import Link from "next/link"
import { Compass, Home, PhoneCall, Search } from "lucide-react"

import { Button } from "@arogdisha/ui/components/ui/button"
import { PublicFooter } from "@/components/shared/public-footer"
import { PublicNavbar } from "@/components/shared/public-navbar"

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar />

      <main className="flex flex-1 items-center py-16">
        <div className="container">
          <div className="mx-auto max-w-2xl space-y-6 rounded-2xl border border-border bg-card p-8 text-center sm:p-12">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-accent text-action">
              <Compass className="size-8" aria-hidden="true" />
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold uppercase tracking-wider text-action">
                ৪০৪ · পৃষ্ঠা পাওয়া যায়নি
              </p>
              <h1 className="text-3xl font-bold leading-tight text-primary sm:text-4xl">
                দুঃখিত, এই পৃষ্ঠাটি খুঁজে পাওয়া যায়নি
              </h1>
              <p className="text-base text-muted-foreground sm:text-lg">
                লিঙ্কটি পরিবর্তন হয়ে থাকতে পারে বা ঠিকানাটি সঠিক নয়। নিচের
                যেকোনো অংশ থেকে প্রয়োজনীয় স্বাস্থ্যসেবার তথ্য খুঁজুন।
              </p>
            </div>

            <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
              <Button
                variant="action"
                size="lg"
                className="gap-2 text-base font-semibold"
                render={<Link href="/" />}
              >
                <Home className="size-4" aria-hidden="true" />
                <span>হোমে ফিরে যান</span>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="gap-2 text-base font-semibold text-primary"
                render={<Link href="/search" />}
              >
                <Search className="size-4" aria-hidden="true" />
                <span>তথ্য অনুসন্ধান করুন</span>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="gap-2 text-base font-semibold text-destructive"
                render={<Link href="/emergency" />}
              >
                <PhoneCall className="size-4" aria-hidden="true" />
                <span>জরুরি যোগাযোগ</span>
              </Button>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  )
}

