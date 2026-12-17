import Link from "next/link"
import { Ambulance, Building2, Droplets, Phone } from "lucide-react"

import { Button, LinkButton } from "@arogdisha/ui/components/ui/button"

export const metadata = {
  title: "জরুরি যোগাযোগ | আরোগদিশা",
  description:
    "জরুরি পরিস্থিতিতে ৯৯৯, স্বাস্থ্য বাতায়ন ১৬২৬৩ এবং ঠাকুরগাঁও জেলার স্থানীয় জরুরি স্বাস্থ্যসেবার যোগাযোগ।",
} as const

const NATIONAL_HELPLINES = [
  {
    id: "999",
    title: "জাতীয় জরুরি সেবা",
    subtitle: "জরুরি পুলিশ, ফায়ার ও অ্যাম্বুলেন্স সহায়তা।",
    displayNumber: "৯৯৯",
    telHref: "tel:999",
  },
  {
    id: "16263",
    title: "স্বাস্থ্য বাতায়ন",
    subtitle: "সরকারি স্বাস্থ্যসেবা হেল্পলাইন।",
    displayNumber: "১৬২৬৩",
    telHref: "tel:16263",
  },
] as const

const LOCAL_EMERGENCY_SERVICES = [
  {
    id: "hospital",
    title: "হাসপাতাল",
    description: "জরুরি বিভাগের যোগাযোগ",
    buttonLabel: "হাসপাতাল খুঁজুন",
    href: "/hospitals",
    Icon: Building2,
  },
  {
    id: "ambulance",
    title: "অ্যাম্বুলেন্স",
    description: "সেবা ও যোগাযোগের তালিকা",
    buttonLabel: "তালিকা দেখুন",
    href: "/ambulances",
    Icon: Ambulance,
  },
  {
    id: "blood-bank",
    title: "ব্লাড ব্যাংক",
    description: "রক্ত পরিসঞ্চালন কেন্দ্র",
    buttonLabel: "তালিকা দেখুন",
    href: "/blood-banks",
    Icon: Droplets,
  },
] as const

export default function EmergencyPage() {
  return (
    <div className="bg-background">
      <section aria-labelledby="emergency-heading" className="bg-muted py-9">
        <div className="container space-y-3.5">
          <nav
            aria-label="ব্রেডক্রাম্ব"
            className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground sm:text-base"
          >
            <Link href="/" className="rounded-sm hover:text-primary">
              হোম
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">জরুরি যোগাযোগ</span>
          </nav>

          <h1
            id="emergency-heading"
            className="text-3xl font-bold leading-tight text-primary sm:text-[46px]"
          >
            জরুরি যোগাযোগ
          </h1>
          <p className="text-base text-muted-foreground sm:text-xl">
            জরুরি পরিস্থিতিতে প্রয়োজনীয় সরকারি সেবার যোগাযোগ।
          </p>
        </div>
      </section>

      <section aria-labelledby="national-helplines-heading" className="py-10">
        <div className="container">
          <h2 id="national-helplines-heading" className="sr-only">
            জাতীয় জরুরি হেল্পলাইন
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {NATIONAL_HELPLINES.map((helpline) => (
              <article
                key={helpline.id}
                className="flex flex-col items-start gap-4 rounded-xl border border-border bg-card p-6"
              >
                <div className="space-y-1">
                  <h3 className="text-2xl font-bold text-primary">
                    {helpline.title}
                  </h3>
                  <p className="text-base text-muted-foreground sm:text-lg">
                    {helpline.subtitle}
                  </p>
                </div>

                <p className="text-4xl font-extrabold tracking-tight text-destructive sm:text-5xl">
                  {helpline.displayNumber}
                </p>

                <LinkButton
                  href={helpline.telHref}
                  variant="action"
                  size="lg"
                  className="w-full gap-2 text-base sm:w-44 sm:text-lg"
                >
                  <Phone className="size-4" aria-hidden="true" />
                  <span>ফোন করুন</span>
                </LinkButton>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="local-emergency-heading"
        className="bg-muted py-10"
      >
        <div className="container space-y-6">
          <div className="space-y-1.5">
            <h2
              id="local-emergency-heading"
              className="text-2xl font-bold text-primary sm:text-[32px]"
            >
              স্থানীয় জরুরি সেবা
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              প্রতিষ্ঠানের প্রকাশিত যোগাযোগ দেখুন।
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {LOCAL_EMERGENCY_SERVICES.map((service) => {
              const Icon = service.Icon
              return (
                <article
                  key={service.id}
                  className="flex flex-col items-start gap-4 rounded-xl border border-border bg-card p-6"
                >
                  <div className="space-y-1">
                    <h3 className="text-xl font-bold text-primary sm:text-2xl">
                      {service.title}
                    </h3>
                    <p className="text-base text-muted-foreground">
                      {service.description}
                    </p>
                  </div>

                  <Icon
                    className={
                      service.id === "blood-bank"
                        ? "size-6 text-destructive"
                        : "size-6 text-action"
                    }
                    aria-hidden="true"
                  />

                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full text-base font-semibold text-primary sm:w-48"
                    render={<Link href={service.href} />}
                  >
                    {service.buttonLabel}
                  </Button>
                </article>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}

