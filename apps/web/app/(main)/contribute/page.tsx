import { PageBanner } from "@/components/shared/page-banner"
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
      <PageBanner
        headingId="contribute-hub-heading"
        title="নতুন তথ্য দিন"
        description="আপনার জানা ডাক্তার, ক্লিনিক, ফার্মেসি বা অ্যাম্বুলেন্সের তথ্য যোগ করুন। আপনার দেওয়া একটি তথ্য অন্য রোগীর পথ সহজ করে।"
        breadcrumbs={[{ label: "হোম", href: "/" }, { label: "নতুন তথ্য দিন" }]}
        illustration="banner-contribute"
      />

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
              নতুন তথ্য বা সংশোধন জমা দিন।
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
            যে কেউ Google দিয়ে লগইন করে তথ্য যোগ বা সংশোধনের প্রস্তাব দিতে পারবেন।
            চেম্বারের সময়, খোলার সময় ও রিভিউ অ্যাডমিন না দেখলেও ৩ দিন পরে প্রকাশ
            হতে পারে। নতুন ডাক্তার বা প্রতিষ্ঠান, ফোন নম্বর ও দাম অ্যাডমিন দেখার পরেই
            প্রকাশ হয়।
          </p>
        </div>
      </section>
    </div>
  )
}
