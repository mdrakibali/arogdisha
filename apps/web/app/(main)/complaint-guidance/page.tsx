import Link from "next/link"

import { Button, LinkButton } from "@arogdisha/ui/components/ui/button"

export const metadata = {
  title: "অভিযোগের নির্দেশনা | আরোগদিশা",
  description:
    "সরকারি অভিযোগের মাধ্যম এবং স্বাস্থ্যসেবা সংক্রান্ত সমস্যায় করণীয় নির্দেশনা।",
} as const

const COMPLAINT_CHANNELS = [
  {
    id: "hospital-authority",
    title: "হাসপাতালের দায়িত্বপ্রাপ্ত কর্তৃপক্ষ",
    description:
      "স্থানীয় সেবা, কাউন্টার বা প্রশাসনিক সমস্যায় সংশ্লিষ্ট কর্তৃপক্ষের সঙ্গে যোগাযোগ করুন।",
    buttonLabel: "হাসপাতালের যোগাযোগ",
    href: "/hospitals",
    external: false,
  },
  {
    id: "grs-portal",
    title: "সরকারি অভিযোগ প্রতিকার ব্যবস্থা",
    description:
      "সরকারি সেবা সংক্রান্ত অভিযোগের জন্য GRS-এর নির্দেশনা অনুসরণ করুন।",
    buttonLabel: "সরকারি অভিযোগ পোর্টাল",
    href: "https://www.grs.gov.bd/",
    external: true,
  },
  {
    id: "arogdisha-correction",
    title: "আরোগদিশার তথ্য নিয়ে সমস্যা",
    description: "আমাদের ওয়েবসাইটের ভুল তথ্য সংশোধনের অনুরোধ পাঠান।",
    buttonLabel: "তথ্য সংশোধন",
    href: "/corrections",
    external: false,
  },
] as const

export default function ComplaintGuidancePage() {
  return (
    <div className="bg-background">
      <section
        aria-labelledby="complaint-guidance-heading"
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
            <span className="text-foreground">অভিযোগ</span>
          </nav>

          <h1
            id="complaint-guidance-heading"
            className="text-3xl font-bold leading-tight text-primary sm:text-[46px]"
          >
            অভিযোগের নির্দেশনা
          </h1>
          <p className="text-base text-muted-foreground sm:text-xl">
            সরকারি অভিযোগের মাধ্যম এবং সেবা সংক্রান্ত সমস্যায় করণীয়।
          </p>
        </div>
      </section>

      <section aria-labelledby="where-to-complain-heading" className="py-10">
        <div className="container space-y-6">
          <div className="space-y-1.5">
            <h2
              id="where-to-complain-heading"
              className="text-2xl font-bold text-primary sm:text-[32px]"
            >
              কোথায় অভিযোগ করবেন
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              আরোগদিশা সরকারি অভিযোগ নিষ্পত্তিকারী প্রতিষ্ঠান নয়।
            </p>
          </div>

          <div className="space-y-4">
            {COMPLAINT_CHANNELS.map((channel) => (
              <article
                key={channel.id}
                className="flex flex-col items-start gap-3 rounded-xl border border-border bg-card p-6"
              >
                <h3 className="text-xl font-bold text-primary sm:text-2xl">
                  {channel.title}
                </h3>
                <p className="text-base text-muted-foreground sm:text-lg">
                  {channel.description}
                </p>
                {channel.external ? (
                  <LinkButton
                    href={channel.href}
                    variant="outline"
                    size="lg"
                    target="_blank"
                    rel="noreferrer"
                    className="w-full text-base font-semibold text-primary sm:w-56"
                  >
                    {channel.buttonLabel}
                  </LinkButton>
                ) : (
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full text-base font-semibold text-primary sm:w-56"
                    render={<Link href={channel.href} />}
                  >
                    {channel.buttonLabel}
                  </Button>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

