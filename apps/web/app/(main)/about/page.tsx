import { Illustration } from "@/components/shared/illustration"
import { PageBanner } from "@/components/shared/page-banner"
import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { publicPageMetadata } from "@/lib/seo"

export function generateMetadata(): Metadata {
  return publicPageMetadata({
    title: "আমাদের সম্পর্কে | আরোগদিশা",
    description:
      "ঠাকুরগাঁওয়ের ডাক্তার, হাসপাতাল, টেস্টের দাম, রক্তদাতা ও ম্যাপ এক জায়গায়।",
    path: "/about",
  })
}

import { AboutSourcesSection } from "@/components/about/about-sources-section"
import {
  ABOUT_FEATURES,
  ABOUT_PRINCIPLES,
  HOW_IT_WORKS_STEPS,
} from "@/constants/pages.constant"

export default function AboutPage() {
  return (
    <>
      <PageBanner
        headingId="about-heading"
        title="আরোগদিশা সম্পর্কে"
        description="ঠাকুরগাঁওয়ের স্বাস্থ্যসেবার তথ্য এক জায়গায়, সবার জন্য ফ্রি।"
        breadcrumbs={[{ label: "হোম", href: "/" }, { label: "আমাদের সম্পর্কে" }]}
        illustration="banner-community"
      />

      <section aria-labelledby="about-story-heading" className="py-12">
        <div className="container grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <h2
              id="about-story-heading"
              className="text-2xl font-bold text-primary sm:text-3xl"
            >
              স্বাস্থ্যসেবার তথ্য সবার জন্য
            </h2>
            <p className="text-base font-medium text-muted-foreground sm:text-lg">
              আরোগদিশা একটি স্বাধীন নাগরিক স্বাস্থ্যতথ্য উদ্যোগ।
            </p>
            <p className="text-base leading-relaxed text-foreground sm:text-lg">
              কোন ডাক্তার কোথায় বসেন, টেস্টে কত লাগবে, রক্ত কোথায় পাওয়া যাবে, এসব
              জানতে মানুষকে অনেক জায়গায় ঘুরতে হয়। আমরা ঠাকুরগাঁও জেলার সেই তথ্য এক
              জায়গায় রাখি। দেখতে লগইন বা টাকা, কোনোটাই লাগে না। ভুল থাকলে যে কেউ
              জানাতে পারেন।
            </p>
          </div>

          <Illustration
            name="step-arrive"
            className="h-auto w-full rounded-2xl lg:col-span-6"
          />
        </div>
      </section>

      <section aria-labelledby="about-features-heading" className="pb-12">
        <div className="container space-y-6">
          <h2
            id="about-features-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            এখানে যা পাবেন
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ABOUT_FEATURES.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="group flex h-full flex-col gap-1.5 rounded-xl border border-border bg-card p-5 transition-colors hover:border-action focus-visible:border-action focus-visible:outline-none"
                >
                  <span className="flex items-center justify-between gap-2 text-lg font-bold text-primary">
                    {item.title}
                    <ArrowRight
                      className="size-5 shrink-0 text-action transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="text-base text-muted-foreground">
                    {item.description}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        aria-labelledby="about-principles-heading"
        className="bg-muted py-10"
      >
        <div className="container space-y-6">
          <div className="space-y-1.5">
            <h2
              id="about-principles-heading"
              className="text-2xl font-bold text-primary sm:text-3xl"
            >
              আমাদের কাজের মূলনীতি
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              এই তিনটি কথা মাথায় রেখে সব তথ্য সাজাই।
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {ABOUT_PRINCIPLES.map((item) => (
              <article
                key={item.id}
                className="space-y-2 rounded-xl border border-border bg-card p-6"
              >
                <h3 className="text-xl font-bold text-primary sm:text-2xl">
                  {item.title}
                </h3>
                <p className="text-base text-muted-foreground">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="about-steps-heading" className="py-10">
        <div className="container space-y-6">
          <h2
            id="about-steps-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            তথ্য কীভাবে আপনার কাছে আসে
          </h2>
          <ol className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <li
                key={step.number}
                className="space-y-1.5 border-t-2 border-action pt-4"
              >
                <p className="text-2xl font-bold text-action">{step.number}</p>
                <h3 className="text-xl font-bold text-primary">{step.title}</h3>
                <p className="text-base text-muted-foreground">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <AboutSourcesSection />
    </>
  )
}
