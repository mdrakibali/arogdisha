import Link from "next/link"
import {
  Ambulance,
  Droplets,
  FlaskConical,
  HeartPulse,
  Hospital,
  Users,
} from "lucide-react"

import { CONTRIBUTE_CATEGORIES } from "@/constants/contribute.constant"
import type { ContributeCategoryId } from "@/types/contribute.type"
import { Button } from "@arogdisha/ui/components/ui/button"

export const metadata = {
  title: "নতুন তথ্য দিন | আরোগদিশা",
  description:
    "ডাক্তার, ক্লিনিক ও ডায়াগনস্টিক, ব্লাড ব্যাংক, ফার্মেসি ও অ্যাম্বুলেন্স সম্পর্কিত নতুন তথ্য বা সংশোধন প্রস্তাব জমা দিন।",
} as const

const CATEGORY_ICONS: Record<ContributeCategoryId, typeof HeartPulse> = {
  doctor: HeartPulse,
  clinic: FlaskConical,
  "blood-bank": Droplets,
  pharmacy: Hospital,
  ambulance: Ambulance,
  correction: Users,
}

export default function ContributePage() {
  return (
    <div className="bg-background">
      <section
        aria-labelledby="contribute-hub-heading"
        className="bg-muted py-9"
      >
        <div className="container space-y-3.5">
          <nav
            aria-label="ব্রেডক্রাম্ব"
            className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground sm:text-base"
          >
            <Link href="/" className="rounded-sm hover:text-primary">
              হোম
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/help" className="rounded-sm hover:text-primary">
              সহায়তা
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">নতুন তথ্য দিন</span>
          </nav>

          <h1
            id="contribute-hub-heading"
            className="text-3xl font-bold leading-tight text-primary sm:text-4xl"
          >
            নতুন তথ্য দিন
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            নতুন প্রকাশিত স্বাস্থ্যসেবার তথ্য যোগ করার অনুরোধ পাঠান।
          </p>
        </div>
      </section>

      <section
        aria-labelledby="contribute-categories-heading"
        className="py-10"
      >
        <div className="container space-y-6">
          <div className="space-y-1.5">
            <h2
              id="contribute-categories-heading"
              className="text-2xl font-bold text-primary sm:text-3xl"
            >
              কোন তথ্যটি যোগ করতে চান?
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              নতুন তথ্য বা সংশোধন জমা দিন — অনুমোদনের পর প্রকাশিত হবে।
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {CONTRIBUTE_CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category.id]
              return (
                <article
                  key={category.id}
                  className="flex flex-col items-start gap-4 rounded-xl border border-border bg-card p-6"
                >
                  <Icon
                    className={
                      category.id === "blood-bank"
                        ? "size-6 text-destructive"
                        : "size-6 text-action"
                    }
                    aria-hidden="true"
                  />

                  <div className="space-y-1">
                    <h3 className="text-xl font-bold text-primary sm:text-2xl">
                      {category.title}
                    </h3>
                    <p className="text-base text-muted-foreground">
                      {category.description}
                    </p>
                  </div>

                  <Button
                    variant="outline"
                    size="lg"
                    className="mt-auto w-full text-base font-semibold text-primary"
                    render={<Link href={category.href} />}
                  >
                    শুরু করুন
                  </Button>
                </article>
              )
            })}
          </div>

          <aside
            aria-labelledby="trusted-contributor-heading"
            className="flex flex-col gap-4 rounded-xl border border-border bg-muted p-6 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="space-y-1">
              <h3
                id="trusted-contributor-heading"
                className="text-xl font-bold text-primary sm:text-2xl"
              >
                বিশ্বস্ত স্থানীয় তথ্যদাতা হন
              </h3>
              <p className="text-base text-muted-foreground">
                স্বেচ্ছাসেবী হিসেবে নির্ধারিত এলাকায় তথ্য যাচাইয়ে সাহায্য করুন।
              </p>
            </div>
            <Button
              variant="outline"
              size="lg"
              className="w-full shrink-0 text-base font-semibold text-primary sm:w-48"
              render={<Link href="/help" />}
            >
              আবেদন করুন
            </Button>
          </aside>
        </div>
      </section>

      <section
        aria-labelledby="local-contributor-note-heading"
        className="bg-muted py-10"
      >
        <div className="container space-y-2">
          <h2
            id="local-contributor-note-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            স্থানীয় তথ্যদাতা হিসেবে সহযোগিতা করুন
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            যে কেউ Google দিয়ে প্রবেশ করে তথ্য যোগ বা সংশোধনের প্রস্তাব দিতে পারবেন।
            বিশ্বস্ত স্থানীয় যাচাইকারীরা নির্ধারিত তথ্য যাচাই করবেন; অনুমোদন ছাড়া কোনো
            তথ্য প্রকাশ হবে না।
          </p>
        </div>
      </section>
    </div>
  )
}
