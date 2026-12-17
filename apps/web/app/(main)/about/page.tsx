import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

export const metadata: Metadata = {
  title: "আমাদের সম্পর্কে | আরোগদিশা",
  description:
    "আরোগদিশা একটি স্বাধীন নাগরিক স্বাস্থ্যতথ্য উদ্যোগ — সঠিক তথ্য, সুস্থতার পথে।",
}

const PRINCIPLES = [
  {
    id: "easy-info",
    title: "সহজ তথ্য",
    description: "বাংলায় প্রয়োজনীয় সেবা খোঁজা।",
  },
  {
    id: "transparency",
    title: "স্বচ্ছতা",
    description: "উৎস, যাচাইয়ের অবস্থা ও প্রকাশিত তথ্য।",
  },
  {
    id: "independence",
    title: "স্বাধীনতা",
    description: "সরকারি হাসপাতালের অফিসিয়াল ওয়েবসাইট নয়।",
  },
] as const

export default function AboutPage() {
  return (
    <>
      <section aria-labelledby="about-heading" className="bg-muted py-9">
        <div className="container space-y-3">
          <nav
            aria-label="ব্রেডক্রাম্ব"
            className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground sm:text-base"
          >
            <Link href="/" className="rounded-sm hover:text-primary">
              হোম
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">আমাদের সম্পর্কে</span>
          </nav>

          <h1
            id="about-heading"
            className="text-3xl font-bold leading-tight text-primary sm:text-4xl"
          >
            আরোগদিশা সম্পর্কে
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            সঠিক তথ্য, সুস্থতার পথে।
          </p>
        </div>
      </section>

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
              ঠাকুরগাঁও থেকে শুরু করে হাসপাতাল, ডাক্তার, পরীক্ষার মূল্য ও
              প্রয়োজনীয় সেবার তথ্য সহজভাবে খুঁজে পাওয়ার সুযোগ তৈরি করাই
              আমাদের উদ্দেশ্য।
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-muted lg:col-span-6">
            <Image
              src="/images/hospitals/care-scene.png"
              alt="স্বাস্থ্যসেবা কেন্দ্রে রোগী ও সেবাকর্মীর তথ্য সহায়তার দৃশ্য"
              width={640}
              height={388}
              className="h-auto w-full object-cover"
            />
          </div>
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
              তথ্যের স্বচ্ছতা, সহজ ব্যবহার ও নাগরিক সহযোগিতা।
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {PRINCIPLES.map((item) => (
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
    </>
  )
}

