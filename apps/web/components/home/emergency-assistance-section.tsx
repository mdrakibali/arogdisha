import Link from "next/link"
import { ArrowRight, FileText, HeartHandshake, PhoneCall } from "lucide-react"

import { HOME_EMERGENCY_CARDS } from "@/mocks/home.mock"
import type { EmergencyContactCard } from "@/types/home.type"

function renderEmergencyIcon(icon: EmergencyContactCard["icon"]) {
  const iconClass = "size-6 text-action"
  switch (icon) {
    case "phone":
      return <PhoneCall className={iconClass} aria-hidden="true" />
    case "heart":
      return <HeartHandshake className={iconClass} aria-hidden="true" />
    case "file":
      return <FileText className={iconClass} aria-hidden="true" />
  }
}

export function EmergencyAssistanceSection() {
  return (
    <section
      aria-labelledby="emergency-heading"
      className="bg-muted py-12 md:py-16"
    >
      <div className="container space-y-8">
        <div className="mx-auto max-w-2xl space-y-2 text-center">
          <h2
            id="emergency-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            প্রয়োজনে সঠিক যোগাযোগ
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            জরুরি পরিস্থিতিতে যোগাযোগের নম্বর ও সরকারি সহায়তার পথ খুঁজে নিন।
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {HOME_EMERGENCY_CARDS.map((card) => (
            <Link
              key={card.id}
              href={card.href}
              className="group flex flex-col justify-between gap-4 rounded-2xl border border-border bg-background p-6 transition-colors hover:border-action/50 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
            >
              <div className="space-y-3">
                <span className="flex size-12 items-center justify-center rounded-xl bg-accent">
                  {renderEmergencyIcon(card.icon)}
                </span>
                <h3 className="text-xl font-semibold text-primary">
                  {card.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {card.description}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-action group-hover:underline">
                <span>বিস্তারিত দেখুন</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

