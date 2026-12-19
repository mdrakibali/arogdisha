import Link from "next/link"
import { Compass, Home, PhoneCall, Search } from "lucide-react"

import { Button } from "@arogdisha/ui/components/ui/button"
import { PublicFooter } from "@/components/shared/public-footer"
import { PublicNavbar } from "@/components/shared/public-navbar"

const QUICK_DIRECTORY_LINKS = [
  { label: "হাসপাতাল", href: "/hospitals" },
  { label: "ডাক্তার", href: "/doctors" },
  { label: "ক্লিনিক ও ডায়াগনস্টিক", href: "/clinics" },
  { label: "ব্লাড ব্যাংক", href: "/blood-banks" },
  { label: "অ্যাম্বুলেন্স", href: "/ambulances" },
] as const

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar user={null} />

      <main className="flex flex-1 items-center bg-muted/40 py-14">
        <div className="container">
          <div className="mx-auto max-w-2xl space-y-6 rounded-2xl border border-border bg-card p-8 text-center shadow-xs sm:p-12">
            <div className="space-y-3">
              <p
                aria-hidden="true"
                className="text-6xl font-extrabold tracking-tight text-primary/20 sm:text-7xl"
              >
                404
              </p>
              <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-accent text-action">
                <Compass className="size-8" aria-hidden="true" />
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold tracking-wide text-action">
                ৪০৪ · পৃষ্ঠা পাওয়া যায়নি
              </p>
              <h1 className="text-3xl font-bold leading-tight text-primary sm:text-4xl">
                দুঃখিত, এই পৃষ্ঠাটি খুঁজে পাওয়া যায়নি
              </h1>
              <p className="text-base text-muted-foreground sm:text-lg">
                লিঙ্কটি পরিবর্তন হয়ে থাকতে পারে বা ঠিকানাটি সঠিক নয়। নিচের যেকোনো
                অংশ থেকে প্রয়োজনীয় স্বাস্থ্যসেবার তথ্য খুঁজুন।
              </p>
            </div>

            <div className="flex flex-col justify-center gap-3 pt-1 sm:flex-row">
              <Button
                variant="action"
                size="lg"
                className="gap-2 text-sm font-semibold sm:text-base"
                render={<Link href="/" />}
              >
                <Home className="size-4" aria-hidden="true" />
                <span>হোমে ফিরে যান</span>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="gap-2 text-sm font-semibold text-primary sm:text-base"
                render={<Link href="/search" />}
              >
                <Search className="size-4" aria-hidden="true" />
                <span>তথ্য অনুসন্ধান করুন</span>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="gap-2 text-sm font-semibold text-destructive sm:text-base"
                render={<Link href="/emergency" />}
              >
                <PhoneCall className="size-4" aria-hidden="true" />
                <span>জরুরি যোগাযোগ</span>
              </Button>
            </div>

            <div className="border-t border-border pt-5">
              <p className="mb-3 text-sm font-medium text-muted-foreground">
                জনপ্রিয় সেবাসমূহ
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {QUICK_DIRECTORY_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-full border border-border bg-muted/60 px-3.5 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-accent"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  )
}
