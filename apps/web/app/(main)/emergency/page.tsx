import Link from "next/link"
import { Ambulance, Building2, Droplets } from "lucide-react"

import { LOCAL_EMERGENCY_SERVICES } from "@/constants/pages.constant"
import { Button } from "@arogdisha/ui/components/ui/button"

import { EmergencyContactsSection } from "@/components/emergency/emergency-contacts-section"
import { getEmergencyContacts } from "@/services/emergency.service"

const SERVICE_ICONS = {
  hospital: Building2,
  ambulance: Ambulance,
  "blood-bank": Droplets,
} as const

export const metadata = {
  title: "জরুরি যোগাযোগ | আরোগদিশা",
  description:
    "জরুরি পরিস্থিতিতে ৯৯৯, স্বাস্থ্য বাতায়ন ১৬২৬৩ এবং ঠাকুরগাঁও জেলার স্থানীয় জরুরি স্বাস্থ্যসেবার যোগাযোগ।",
} as const

export default async function EmergencyPage() {
  const contacts = await getEmergencyContacts()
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
            className="text-3xl font-bold leading-tight text-primary sm:text-4xl"
          >
            জরুরি যোগাযোগ
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            জরুরি পরিস্থিতিতে প্রয়োজনীয় সরকারি সেবার যোগাযোগ।
          </p>
        </div>
      </section>

      <EmergencyContactsSection contacts={contacts} />

      <section
        aria-labelledby="local-emergency-heading"
        className="bg-muted py-10"
      >
        <div className="container space-y-6">
          <div className="space-y-1.5">
            <h2
              id="local-emergency-heading"
              className="text-2xl font-bold text-primary sm:text-3xl"
            >
              স্থানীয় জরুরি সেবা
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              প্রতিষ্ঠানের প্রকাশিত যোগাযোগ দেখুন।
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {LOCAL_EMERGENCY_SERVICES.map((service) => {
              const Icon = SERVICE_ICONS[service.id]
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
