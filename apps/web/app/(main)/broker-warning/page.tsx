import type { Metadata } from "next"
import { Check, MessageCircleWarning } from "lucide-react"

import { BrokerHelpSection } from "@/components/broker-warning/broker-help-section"
import { BrokerTrickCard } from "@/components/broker-warning/broker-trick-card"
import { OfficialFeesSection } from "@/components/broker-warning/official-fees-section"
import { PageBanner } from "@/components/shared/page-banner"
import { ShareButton } from "@/components/shared/share-button"
import {
  BROKER_QUESTIONS,
  BROKER_RULES,
  BROKER_SOURCES,
  BROKER_TRICKS,
} from "@/constants/broker-warning.constant"
import { getEmergencyContacts } from "@/services/emergency.service"
import {
  getHospitalIfPublished,
  getPublishedHospitalFees,
} from "@/services/hospital.service"
import { publicPageMetadata } from "@/lib/seo"

export function generateMetadata(): Metadata {
  return publicPageMetadata({
    title: "দালাল থেকে সাবধান | আরোগদিশা",
    description:
      "হাসপাতালে সিট, টেস্ট, ওষুধ বা অ্যাম্বুলেন্সের নামে অচেনা কেউ টাকা চাইলে কী বলবেন, কী করবেন।",
    path: "/broker-warning",
  })
}

export default async function BrokerWarningPage() {
  const [hospital, contacts] = await Promise.all([
    getHospitalIfPublished(),
    getEmergencyContacts(),
  ])
  const fees = hospital ? await getPublishedHospitalFees(hospital.slug) : []

  return (
    <>
      <PageBanner
        headingId="broker-warning-heading"
        title="দালালের হাতে টাকা দেবেন না"
        description="সিট, টেস্ট, ওষুধ বা গাড়ির নামে অচেনা কেউ টাকা চাইলে একটাই উত্তর: “লাগবে না, আমি কাউন্টারে কথা বলছি।”"
        breadcrumbs={[
          { label: "হোম", href: "/" },
          { label: "হাসপাতাল গাইড", href: "/hospital-guide" },
          { label: "দালাল থেকে সাবধান" },
        ]}
        illustration="banner-broker"
      >
        <ShareButton
          title="হাসপাতালে দালাল থেকে সাবধান"
          path="/broker-warning"
        />
      </PageBanner>

      <section
        aria-labelledby="broker-tricks-heading"
        className="py-9 md:py-12"
      >
        <div className="container space-y-6">
          <h2
            id="broker-tricks-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            দালাল যা বলে, আর আপনি যা করবেন
          </h2>
          <ul className="grid gap-5 md:grid-cols-2">
            {BROKER_TRICKS.map((trick) => (
              <BrokerTrickCard key={trick.id} trick={trick} />
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-muted py-9 md:py-12">
        <div className="container grid gap-10 lg:grid-cols-2">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-primary sm:text-3xl">
              অচেনা কেউ এসব জিজ্ঞেস করলে সাবধান
            </h2>
            <ul className="space-y-3">
              {BROKER_QUESTIONS.map((question) => (
                <li
                  key={question}
                  className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 text-base text-foreground sm:text-lg"
                >
                  <MessageCircleWarning
                    className="mt-1 size-5 shrink-0 text-destructive"
                    aria-hidden="true"
                  />
                  “{question}”
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-primary sm:text-3xl">
              এই পাঁচটি কথা মনে রাখুন
            </h2>
            <ul className="space-y-3">
              {BROKER_RULES.map((rule) => (
                <li
                  key={rule}
                  className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 text-base text-foreground sm:text-lg"
                >
                  <Check
                    className="mt-1 size-5 shrink-0 text-action"
                    aria-hidden="true"
                  />
                  {rule}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {hospital && fees.length ? (
        <OfficialFeesSection hospital={hospital} fees={fees} />
      ) : null}
      <BrokerHelpSection contacts={contacts} />

      <div className="container py-6 text-sm text-muted-foreground">
        <p>
          এটি সাধারণ সতর্কতা; কোনো ব্যক্তি বা প্রতিষ্ঠানকে দায়ী করা হচ্ছে না। লেখার
          ভিত্তি:{" "}
          {BROKER_SOURCES.map((source, index) => (
            <span key={source.href}>
              {index ? " এবং " : ""}
              <a
                href={source.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-action underline"
              >
                {source.label}
              </a>
            </span>
          ))}
          ।
        </p>
      </div>
    </>
  )
}
